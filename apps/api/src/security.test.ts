import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { test } from 'node:test';
import { Request, Response } from 'express';
import { appConfig } from './config';
import { UpstashStore } from './middleware/limiter.middleware';
import { SecurityGuard } from './middleware/security.middleware';
import prisma from './prisma';
import { BalanceService } from './services/balance.service';
import { BookingService } from './services/booking.service';
import { CuponService } from './services/cupon.service';
import { MediaService } from './services/media.service';
import { PenginapanService } from './services/penginapan.service';
import { ReportService } from './services/report.service';
import { CryptoHelper } from './utils/crypto';
import { ServiceError } from './utils/service-error';

function runGuard(reqParts: Partial<Request>): { status?: number; body?: unknown; nextCalled: boolean } {
  const guard = new SecurityGuard();
  let status: number | undefined;
  let body: unknown;
  let nextCalled = false;

  const req = {
    body: reqParts.body ?? {},
    query: reqParts.query ?? {},
    params: reqParts.params ?? {},
  } as Request;

  const res = {
    status(code: number) {
      status = code;
      return this;
    },
    json(payload: unknown) {
      body = payload;
      return this;
    },
  } as unknown as Response;

  guard.handle(req, res, () => {
    nextCalled = true;
  });

  return { status, body, nextCalled };
}

test('CryptoHelper hashes with 100k PBKDF2 and verifies legacy 1k hashes', () => {
  const helper = new CryptoHelper();
  const modern = helper.hashPassword('StrongPass!23');
  assert.ok(modern.startsWith('100000$'));
  assert.equal(helper.comparePassword('StrongPass!23', modern), true);
  assert.equal(helper.comparePassword('WrongPass', modern), false);

  const salt = crypto.randomBytes(16).toString('hex');
  const legacyHash = crypto.pbkdf2Sync('legacy123', salt, 1000, 64, 'sha256').toString('hex');
  assert.equal(helper.comparePassword('legacy123', `${salt}:${legacyHash}`), true);
  assert.equal(helper.comparePassword('wrong', `${salt}:${legacyHash}`), false);
});

test('SecurityGuard blocks SQLi, XSS, details/svg tags, prototype pollution, and invalid numbers', () => {
  assert.equal(runGuard({ body: { q: "' OR 1=1 --" } }).status, 400);
  assert.equal(runGuard({ body: { comment: '<script>alert(1)</script>' } }).status, 400);
  assert.equal(runGuard({ body: { comment: '<details open ontoggle=alert(1)>' } }).status, 400);
  assert.equal(runGuard({ body: { comment: '<svg onload=alert(1)>' } }).status, 400);
  assert.equal(runGuard({ body: { image: 'data:image/svg+xml;base64,PHN2Zz4=' } }).status, 400);
  assert.equal(runGuard({ body: JSON.parse('{"__proto__":{"polluted":true}}') }).status, 400);
  assert.equal(runGuard({ body: { nominal: -5 } }).status, 400);
  assert.equal(runGuard({ body: { discountPercent: 101 } }).status, 400);
  assert.equal(runGuard({ body: { title: 'Cozy Villa in Bali', nominal: 50000 } }).nextCalled, true);
});

test('MediaService blocks HTTP, private IPs, credentials, non-443 ports, and non-allowlisted hosts', async () => {
  const media = new MediaService();
  assert.equal(media.isSafeUrl('/images/bali.svg'), true);
  assert.equal(media.isSafeUrl('/images/../secret'), false);
  assert.equal(media.isSafeUrl('http://images.unsplash.com/photo.jpg'), false);
  assert.equal(media.isSafeUrl('https://user:pass@images.unsplash.com/photo.jpg'), false);
  assert.equal(media.isSafeUrl('https://images.unsplash.com:8443/photo.jpg'), false);
  assert.equal(media.isSafeUrl('https://127.0.0.1/image.png'), false);
  assert.equal(media.isSafeUrl('https://evil.example.com/a.png'), false);
  assert.equal(media.isSafeUrl('https://images.unsplash.com/photo-1'), true);
  assert.equal(media.isSafeUrl('data:image/png;base64,abc'), false);
});

test('BalanceService prevents admin from reading another user balance', async () => {
  const service = new BalanceService(prisma);
  const users = await prisma.user.findMany();
  const admin = users.find((u) => u.role === 'admin');
  const customer = users.find((u) => u.role === 'user');
  assert.ok(admin?.id && customer?.id);

  await assert.rejects(
    () => service.getBalance(customer.id!, admin.id!, 'admin'),
    (err: unknown) => err instanceof ServiceError && err.statusCode === 403,
  );
  const own = await service.getBalance(customer.id!, customer.id!, 'user');
  assert.equal(own.userId, customer.id);
});

test('CuponService validates coupon codes case-insensitively', async () => {
  const service = new CuponService(prisma);
  const coupons = await prisma.cupon.findMany();
  const props = await prisma.penginapan.findMany({ take: 1 });
  const targetCoupon = coupons.find((c) => c.penginapanId === null);
  assert.ok(targetCoupon && props[0]);

  const result = await service.validateCupon(
    targetCoupon.code.toLowerCase(),
    props[0].id,
  );
  assert.equal(result.valid, true);
  assert.equal(result.cuponId, targetCoupon.id);
});

test('PenginapanService.updateProperty preserves existing booking history', async () => {
  const service = new PenginapanService(prisma);
  const properties = await prisma.penginapan.findMany({
    include: { kategoriFasilitas: true, kategoriKamar: true },
  });
  const withBookings: { prop: (typeof properties)[number]; count: number }[] = [];
  for (const prop of properties) {
    const count = await prisma.transaksiPenginapan.count({
      where: { penginapanId: prop.id },
    });
    if (count > 0) withBookings.push({ prop, count });
  }
  assert.ok(withBookings.length > 0);
  const { prop, count: beforeCount } = withBookings[0];
  const room = prop.kategoriKamar![0];

  await service.updateProperty(prop.id, prop.userId!, 'admin', {
    title: prop.title,
    kategoriPenginapanId: prop.kategoriPenginapanId,
    kategoriDestinasiId: prop.kategoriDestinasiId,
    address: prop.address,
    description: prop.description || 'Updated description',
    umurPenginapan: prop.umurPenginapan || 2,
    rules: prop.rules || 'No smoking',
    faq: prop.faq || 'Q: Check-in? A: 2PM',
    image: prop.image,
    fasilitas: (prop.kategoriFasilitas || []).map((f) => f.nama),
    kamar: [
      {
        maxKasur: room.maxKasur,
        maxAdult: room.maxAdult,
        maxChild: room.maxChild,
        maxKamar: Math.max(room.maxKamar, 1),
        harga: Number(room.harga),
        hargaPerChild: Number(room.hargaPerChild),
      },
    ],
  });

  const afterCount = await prisma.transaksiPenginapan.count({
    where: { penginapanId: prop.id },
  });
  assert.equal(afterCount, beforeCount);
});

test('BookingService rejects overlapping overbooking dates', async () => {
  const bookingService = new BookingService(prisma);
  const users = await prisma.user.findMany();
  const customer = users.find((u) => u.role === 'user');
  const properties = await prisma.penginapan.findMany({
    include: { kategoriKamar: true },
  });
  const prop = properties[0];
  const room = prop.kategoriKamar![0];
  assert.ok(customer?.id && prop && room);

  const beforeBal = await prisma.balance.findUnique({ where: { userId: customer.id } });
  const created = await bookingService.createBooking(customer.id, {
    penginapanId: prop.id,
    kamarId: room.id,
    checkIn: '2030-06-10',
    checkOut: '2030-06-12',
    jumlahDewasa: 1,
    jumlahAnak: 0,
    jumlahKamar: room.maxKamar,
  });

  try {
    await assert.rejects(
      () =>
        bookingService.createBooking(customer.id!, {
          penginapanId: prop.id,
          kamarId: room.id,
          checkIn: '2030-06-11',
          checkOut: '2030-06-13',
          jumlahDewasa: 1,
          jumlahAnak: 0,
          jumlahKamar: 1,
        }),
      (err: unknown) => err instanceof ServiceError && err.statusCode === 409,
    );
  } finally {
    const bookingId = (created as { id?: string })?.id;
    if (bookingId) {
      await prisma.transaksiPenginapan.deleteMany({ where: { id: bookingId } }).catch(() => {});
    }
    if (beforeBal) {
      await prisma.balance.update({
        where: { userId: customer.id },
        data: { saldo: beforeBal.saldo },
      });
    }
  }
});

test('ReportService rejects overly long subject and sanitizes input cleanly', async () => {
  const report = new ReportService();
  await assert.rejects(
    () =>
      report.sendReport({
        name: 'Alice',
        email: 'alice@example.com',
        subject: 'A'.repeat(160),
        message: 'Hello',
      }),
    (err: unknown) => err instanceof ServiceError && err.statusCode === 400,
  );
  await report.sendReport({
    name: 'Alice\r\nBcc: evil@example.com',
    email: 'alice@example.com',
    subject: 'Support\r\nInjected',
    message: 'Need help with booking.',
  });
});

test('UpstashStore pipelines INCR/PTTL/PEXPIRE and fails open on network errors', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; body: string }> = [];
  let shouldFail = false;

  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    if (shouldFail) throw new Error('Network down');
    const url = String(input);
    const body = String(init?.body ?? '');
    calls.push({ url, body });
    const parsed = JSON.parse(body) as Array<Array<string | number>>;
    if (parsed[0]?.[0] === 'INCR') {
      return new globalThis.Response(JSON.stringify([{ result: 1 }, { result: -1 }]), {
        status: 200,
      });
    }
    return new globalThis.Response(JSON.stringify([{ result: 1 }]), { status: 200 });
  }) as typeof fetch;

  try {
    const store = new UpstashStore('rl:test:', 'https://redis.example.com/', 'tok', 60000);
    assert.equal(store.localKeys, false);

    const inc = await store.increment('1.2.3.4');
    assert.equal(inc.totalHits, 1);
    assert.ok(inc.resetTime instanceof Date);
    assert.equal(calls.length, 2);
    assert.equal(calls[0].url, 'https://redis.example.com/pipeline');
    assert.ok(calls[0].body.includes('rl:test:1.2.3.4'));
    assert.ok(calls[1].body.includes('PEXPIRE'));

    await store.decrement('1.2.3.4');
    await store.resetKey('1.2.3.4');
    assert.ok(calls[2].body.includes('DECR'));
    assert.ok(calls[3].body.includes('DEL'));

    shouldFail = true;
    const fallback = await store.increment('1.2.3.4');
    assert.equal(fallback.totalHits, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('AppConfig detects JWT secret length and optional SMTP/Upstash readiness', () => {
  assert.ok(appConfig.jwtSecret.length >= 32);
  assert.equal(typeof appConfig.isSmtpReady(), 'boolean');
  assert.equal(typeof appConfig.isUpstashReady(), 'boolean');
  assert.ok(Array.isArray(appConfig.getMissingProdVars()));
});

