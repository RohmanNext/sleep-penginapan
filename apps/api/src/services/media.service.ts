import dns from 'dns/promises';
import net from 'net';
import { appConfig } from '../config';
import { ServiceError } from '../utils/service-error';

export interface ProxyResult {
  buffer: Buffer;
  contentType: string;
}

export class MediaService {
  private readonly maxBytes = 5 * 1024 * 1024;
  private readonly timeoutMs = 5000;
  private readonly allowedMimeTypes = new Set<string>([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif',
  ]);

  public isAllowedHost(hostname: string): boolean {
    const host = hostname.toLowerCase();
    for (const allowed of appConfig.allowedDomains) {
      if (host === allowed || host.endsWith(`.${allowed}`)) {
        return true;
      }
    }
    return false;
  }

  public isSafeUrl(rawUrl: string): boolean {
    if (!rawUrl || typeof rawUrl !== 'string') return false;
    const trimmed = rawUrl.trim();
    if (trimmed.startsWith('/images/') || trimmed.startsWith('/api/uploads/')) {
      return !trimmed.includes('..');
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:') return false;
      if (parsed.username || parsed.password) return false;
      if (parsed.port && parsed.port !== '443') return false;
      if (this.isPrivateIp(parsed.hostname)) return false;
      return this.isAllowedHost(parsed.hostname);
    } catch {
      return false;
    }
  }

  public async validateUrl(rawUrl: string): Promise<URL> {
    if (!rawUrl || typeof rawUrl !== 'string') {
      throw new ServiceError(400, 'Image URL is required.');
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl.trim());
    } catch {
      throw new ServiceError(400, 'Invalid image URL.');
    }

    if (parsed.protocol !== 'https:') {
      throw new ServiceError(400, 'Only HTTPS image URLs are allowed.');
    }
    if (parsed.username || parsed.password) {
      throw new ServiceError(400, 'Image URLs must not contain credentials.');
    }
    if (parsed.port && parsed.port !== '443') {
      throw new ServiceError(400, 'Only standard HTTPS port 443 is allowed.');
    }

    const hostname = parsed.hostname.toLowerCase();
    if (
      hostname === 'localhost' ||
      hostname.endsWith('.local') ||
      hostname.endsWith('.internal')
    ) {
      throw new ServiceError(403, 'Target host is forbidden.');
    }

    if (net.isIP(hostname) && this.isPrivateIp(hostname)) {
      throw new ServiceError(403, 'Private IP addresses are forbidden.');
    }

    if (!this.isAllowedHost(hostname)) {
      throw new ServiceError(403, 'Image domain is not in the allowlist.');
    }

    const records = await dns.lookup(hostname, { all: true }).catch(() => []);
    if (records.length === 0) {
      throw new ServiceError(400, 'Unable to resolve image host.');
    }
    for (const record of records) {
      if (this.isPrivateIp(record.address)) {
        throw new ServiceError(403, 'Resolved IP address is forbidden.');
      }
    }

    return parsed;
  }

  public async fetchImage(rawUrl: string): Promise<ProxyResult> {
    const parsedUrl = await this.validateUrl(rawUrl);

    const response = await fetch(parsedUrl.toString(), {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (response.status >= 300 && response.status < 400) {
      throw new ServiceError(403, 'Image redirects are not allowed.');
    }

    if (!response.ok) {
      throw new ServiceError(502, 'Failed to fetch remote image.');
    }

    const rawContentType = (
      response.headers.get('content-type') || ''
    ).toLowerCase();
    const contentType = rawContentType.split(';')[0].trim();
    if (!this.allowedMimeTypes.has(contentType)) {
      throw new ServiceError(
        400,
        'Only raster image formats (JPEG, PNG, WebP, GIF, AVIF) are allowed.',
      );
    }

    const contentLength = Number(response.headers.get('content-length') || '0');
    if (contentLength > this.maxBytes) {
      throw new ServiceError(413, 'Remote image exceeds maximum size.');
    }

    const arrayBuffer = await response.arrayBuffer();
    if (arrayBuffer.byteLength > this.maxBytes) {
      throw new ServiceError(413, 'Remote image exceeds maximum size.');
    }

    return {
      buffer: Buffer.from(arrayBuffer),
      contentType,
    };
  }

  private isPrivateIp(ip: string): boolean {
    const clean = ip.toLowerCase().replace(/^\[|\]$/g, '');
    if (clean === 'localhost' || clean === '::1' || clean === '0.0.0.0') {
      return true;
    }
    if (clean.startsWith('fe80:') || clean.startsWith('fc') || clean.startsWith('fd')) {
      return true;
    }
    const ipv4 = clean.startsWith('::ffff:') ? clean.slice(7) : clean;
    const parts = ipv4.split('.').map((p) => Number(p));
    if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
      return net.isIP(clean) !== 0;
    }
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return false;
  }
}
