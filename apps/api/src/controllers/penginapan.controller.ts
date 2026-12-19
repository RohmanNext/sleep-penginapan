import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { PenginapanService } from '../services/penginapan.service';
import { HttpReply } from '../utils/http-reply';
import { isDatabaseConfigured } from '../prisma';

export class PenginapanController {
  private readonly propertyService: PenginapanService;

  constructor(propertyService: PenginapanService) {
    this.propertyService = propertyService;
  }

  private parseArrayField(value: unknown): unknown {
    if (Array.isArray(value)) return value;
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed) as unknown;
        return Array.isArray(parsed) ? parsed : value;
      } catch {
        return value;
      }
    }
    return [trimmed];
  }

  private normalizeBody(body: Record<string, unknown>): Record<string, unknown> {
    return {
      ...body,
      image:
        body.image !== undefined ? this.parseArrayField(body.image) : undefined,
      fasilitas:
        body.fasilitas !== undefined
          ? this.parseArrayField(body.fasilitas)
          : undefined,
      kamar:
        body.kamar !== undefined ? this.parseArrayField(body.kamar) : undefined,
    };
  }

  public async createPenginapan(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const files = Array.isArray(req.files)
        ? (req.files as Express.Multer.File[])
        : undefined;
      const property = await this.propertyService.createProperty(
        req.user.id,
        req.user.role,
        this.normalizeBody((req.body || {}) as Record<string, unknown>),
        files,
      );
      return res.status(201).send({
        message: 'Property created successfully.',
        penginapan: property,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async getAllPenginapan(
    req: Request,
    res: Response,
  ): Promise<Response> {
    try {
      if (!isDatabaseConfigured()) {
        res.set('Cache-Control', 'no-store');
        return res.status(200).send([]);
      }
      const limit =
        typeof req.query.limit === 'string' && req.query.limit.trim() !== ''
          ? Number(req.query.limit)
          : undefined;
      const offset =
        typeof req.query.offset === 'string' && req.query.offset.trim() !== ''
          ? Number(req.query.offset)
          : undefined;
      const properties = await this.propertyService.getProperties({
        kategoriPenginapanId:
          typeof req.query.kategoriPenginapanId === 'string'
            ? req.query.kategoriPenginapanId
            : undefined,
        kategoriDestinasiId:
          typeof req.query.kategoriDestinasiId === 'string'
            ? req.query.kategoriDestinasiId
            : undefined,
        search:
          typeof req.query.search === 'string' ? req.query.search : undefined,
        adminId:
          typeof req.query.adminId === 'string' ? req.query.adminId : undefined,
        limit: limit !== undefined && Number.isFinite(limit) ? limit : undefined,
        offset:
          offset !== undefined && Number.isFinite(offset) ? offset : undefined,
      });
      if (!req.query.adminId) {
        res.set('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
      }
      return res.status(200).send(properties);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async getPenginapanById(
    req: Request,
    res: Response,
  ): Promise<Response> {
    try {
      const property = await this.propertyService.getPropertyById(
        String(req.params.id),
      );
      return res.status(200).send(property);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async updatePenginapan(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const files = Array.isArray(req.files)
        ? (req.files as Express.Multer.File[])
        : undefined;
      const property = await this.propertyService.updateProperty(
        String(req.params.id),
        req.user.id,
        req.user.role,
        this.normalizeBody((req.body || {}) as Record<string, unknown>),
        files,
      );
      return res.status(200).send({
        message: 'Property updated successfully.',
        penginapan: property,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async deletePenginapan(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      await this.propertyService.deleteProperty(
        String(req.params.id),
        req.user.id,
        req.user.role,
      );
      return res.status(200).send({ message: 'Property deleted successfully.' });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async getCategories(
    _req: Request,
    res: Response,
  ): Promise<Response> {
    try {
      if (!isDatabaseConfigured()) {
        res.set('Cache-Control', 'no-store');
        return res.status(200).send([]);
      }
      const categories = await this.propertyService.getCategories();
      res.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
      return res.status(200).send(categories);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async getDestinations(
    _req: Request,
    res: Response,
  ): Promise<Response> {
    try {
      if (!isDatabaseConfigured()) {
        res.set('Cache-Control', 'no-store');
        return res.status(200).send([]);
      }
      const destinations = await this.propertyService.getDestinations();
      res.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
      return res.status(200).send(destinations);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async createDestination(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      const destination = await this.propertyService.createDestination(
        req.body?.negara,
        req.body?.provinsi,
        req.body?.daerah,
      );
      return res.status(201).send(destination);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }
}
