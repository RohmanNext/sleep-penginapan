import jwt, { SignOptions } from 'jsonwebtoken';
import { JWT_SECRET } from '../config';

export interface TokenPayload {
  id: string;
  username?: string;
  email: string;
  role?: string;
  purpose?: string;
}

export class JwtHelper {
  public signToken(
    payload: TokenPayload,
    expiresIn: SignOptions['expiresIn'] = '1d',
  ): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn });
  }

  public verifyToken<T extends object = TokenPayload>(token: string): T {
    return jwt.verify(token, JWT_SECRET) as T;
  }
}

export const jwtHelper = new JwtHelper();

export const createToken = (
  payload: TokenPayload,
  keepLogin: boolean = false,
): string => {
  return jwtHelper.signToken(payload, keepLogin ? '8h' : '1d');
};
