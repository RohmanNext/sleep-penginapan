import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { CuponService } from '../services/cupon.service';
import { HttpReply } from '../utils/http-reply';
import { isDatabaseConfigured } from '../prisma';

export class CuponController {
  private readonly cuponService: CuponService;

  constructor(cuponService: CuponService) {
    this.cuponService = cuponService;
  }

  public async createCupon(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const cupon = await this.cuponService.createCupon(
        req.user.id,
        req.user.role,
        req.body,
      );
      return res.status(201).send({
        message: 'Coupon created successfully.',
        cupon,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async getCuponsByPenginapanId(
    req: Request,
    res: Response,
  ): Promise<Response> {
    try {
      const cupons = await this.cuponService.getPropertyCupons(
        String(req.params.penginapanId),
      );
      return res.status(200).send(cupons);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async validateCupon(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      const actorId = req.user?.id || req.body?.userId;
      const result = await this.cuponService.validateCupon(
        req.body?.code,
        req.body?.penginapanId,
        typeof actorId === 'string' ? actorId : undefined,
      );
      return res.status(200).send(result);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async getAllCupons(req: Request, res: Response): Promise<Response> {
    try {
      const adminId =
        typeof req.query.adminId === 'string' ? req.query.adminId : undefined;
      if (!isDatabaseConfigured()) {
        res.set('Cache-Control', 'no-store');
        return res.status(200).send([]);
      }
      const cupons = await this.cuponService.getCupons(adminId);
      if (!adminId) {
        res.set('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
      }
      return res.status(200).send(cupons);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async getCuponById(req: Request, res: Response): Promise<Response> {
    try {
      const cupon = await this.cuponService.getCuponById(String(req.params.id));
      return res.status(200).send(cupon);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async updateCupon(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const updated = await this.cuponService.updateCupon(
        String(req.params.id),
        req.user.id,
        req.user.role,
        req.body,
      );
      return res.status(200).send(updated);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async deleteCupon(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      await this.cuponService.deleteCupon(
        String(req.params.id),
        req.user.id,
        req.user.role,
      );
      return res.status(200).send({ message: 'Coupon deleted successfully.' });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }
}
