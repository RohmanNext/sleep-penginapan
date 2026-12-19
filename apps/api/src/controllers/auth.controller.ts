import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { AuthService } from '../services/auth.service';
import { HttpReply } from '../utils/http-reply';

export class AuthController {
  private readonly authService: AuthService;

  constructor(authService: AuthService) {
    this.authService = authService;
  }

  public async register(req: Request, res: Response): Promise<Response> {
    try {
      const user = await this.authService.registerUser(req.body);
      return res.status(201).send({
        message:
          'User registered successfully. You can login immediately. Please check your email for account details.',
        user,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async login(req: Request, res: Response): Promise<Response> {
    try {
      const result = await this.authService.loginUser(req.body);
      return res.status(200).send({
        message: 'Login successful.',
        user: result.user,
        token: result.token,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async loginOAuth(req: Request, res: Response): Promise<Response> {
    try {
      const accessToken =
        typeof req.body?.accessToken === 'string' ? req.body.accessToken : '';
      const result = await this.authService.loginOAuth(accessToken);
      return res.status(200).send({
        message: 'OAuth login successful.',
        user: result.user,
        token: result.token,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async keepLogin(req: AuthRequest, res: Response): Promise<Response> {
    try {
      if (!req.user?.id) {
        return res.status(401).send({ message: 'Invalid token payload.' });
      }
      const result = await this.authService.keepLogin(req.user.id);
      return res.status(200).send({
        message: 'Token verified successfully.',
        user: result.user,
        token: result.token,
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async forgotPassword(req: Request, res: Response): Promise<Response> {
    try {
      await this.authService.forgotPassword(req.body?.email);
      return res.status(200).send({
        message:
          'If the email is registered, a password reset link has been sent.',
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async resetPassword(req: Request, res: Response): Promise<Response> {
    try {
      await this.authService.resetPassword(
        req.body?.token,
        req.body?.newPassword,
      );
      return res
        .status(200)
        .send({ message: 'Password has been reset successfully.' });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }

  public async verifyEmail(req: Request, res: Response): Promise<Response> {
    try {
      const token =
        typeof req.query.token === 'string' ? req.query.token : undefined;
      await this.authService.verifyEmail(token);
      return res.status(200).send({
        message: 'Email verified successfully. You can now sign in.',
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }
}
