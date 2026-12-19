import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { UserService } from '../services/user.service';
import { HttpReply } from '../utils/http-reply';

export class UserController {
  private readonly userService: UserService;

  constructor(userService: UserService) {
    this.userService = userService;
  }

  public async getUsers(_req: AuthRequest, res: Response): Promise<Response> {
    try {
      const users = await this.userService.getUsers();
      return res.status(200).send(users);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async getUserById(req: AuthRequest, res: Response): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const user = await this.userService.getUserById(
        String(req.params.id),
        req.user.id,
        req.user.role,
      );
      return res.status(200).send(user);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async updateProfile(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const user = await this.userService.updateProfile(
        String(req.params.id),
        req.user.id,
        req.body,
        req.file,
      );
      return res.status(200).send({
        message: 'Profile updated successfully.',
        user,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async savePenginapan(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const user = await this.userService.saveProperty(
        String(req.params.id),
        req.user.id,
        req.body?.penginapanId,
      );
      return res.status(200).send({
        message: 'Property saved successfully.',
        user,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async unsavePenginapan(
    req: AuthRequest,
    res: Response,
  ): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Authentication required.' });
      }
      const user = await this.userService.unsaveProperty(
        String(req.params.id),
        req.user.id,
        req.body?.penginapanId,
      );
      return res.status(200).send({
        message: 'Property removed from saved list.',
        user,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }
}
