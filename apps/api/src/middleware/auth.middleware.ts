import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config';
import prisma from '../prisma';
import { SupabaseService } from '../services/supabase.service';

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export class AuthMiddleware {
  private readonly supabaseService: SupabaseService;

  constructor(supabaseService: SupabaseService = new SupabaseService()) {
    this.supabaseService = supabaseService;
  }

  public verifyToken = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void | Response> => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        return res
          .status(401)
          .json({ success: false, message: 'Authentication token not found.' });
      }

      const token = authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : authHeader.trim();

      if (!token) {
        return res
          .status(401)
          .json({ success: false, message: 'Authentication token is empty.' });
      }

      try {
        const decoded = jwt.verify(token, JWT_SECRET) as Partial<AuthUser>;
        if (!decoded.id || !decoded.email) {
          return res
            .status(401)
            .json({ success: false, message: 'Invalid token payload.' });
        }
        req.user = {
          id: String(decoded.id),
          email: String(decoded.email),
          username: String(decoded.username || ''),
          role: String(decoded.role || 'user'),
        };
        return next();
      } catch {
        // Fallback: verify Supabase OAuth access token if configured
        const profile = await this.supabaseService.verifyToken(token);
        if (!profile) {
          return res.status(401).json({
            success: false,
            message: 'Invalid or expired authentication token.',
          });
        }

        const localUser = await prisma.user.findUnique({
          where: { email: profile.email },
        });
        if (!localUser) {
          return res.status(401).json({
            success: false,
            message: 'Account is not registered in the application.',
          });
        }

        req.user = {
          id: localUser.id,
          email: localUser.email,
          username: localUser.username,
          role: localUser.role,
        };
        return next();
      }
    } catch {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token.',
      });
    }
  };

  public requireRole = (...roles: string[]) => {
    return (
      req: AuthRequest,
      res: Response,
      next: NextFunction,
    ): void | Response => {
      if (!req.user) {
        return res
          .status(401)
          .json({ success: false, message: 'Authentication required.' });
      }
      if (!roles.includes(req.user.role)) {
        return res
          .status(403)
          .json({ success: false, message: 'Insufficient permissions.' });
      }
      return next();
    };
  };
}

export const authMiddleware = new AuthMiddleware();
export const verifyToken = authMiddleware.verifyToken;
