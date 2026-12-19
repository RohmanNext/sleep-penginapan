import { appConfig } from '../config';
import { DbClient, UserRecord } from '../types/db.types';
import {
  comparePassword,
  generateCryptoToken,
  hashPassword,
} from '../utils/crypto';
import { createToken, jwtHelper, TokenPayload } from '../utils/jwt';
import { mailHelper, sendEmailTemplate } from '../utils/mail';
import { ServiceError } from '../utils/service-error';
import { SupabaseService } from './supabase.service';

export interface SafeUser {
  id: string;
  nama: string;
  username: string;
  email: string;
  role: string;
  address: string | null;
  tanggalLahir: Date | null;
  profileImage?: string | null;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  balance?: UserRecord['balance'];
  reviews?: UserRecord['reviews'];
  savedPenginapan?: UserRecord['savedPenginapan'];
}

export interface RegisterInput {
  nama?: string;
  username?: string;
  email?: string;
  password?: string;
  address?: string;
  tanggalLahir?: string;
  role?: string;
}

export interface LoginInput {
  email?: string;
  password?: string;
  keepLogin?: boolean;
}

export class AuthService {
  private readonly db: DbClient;
  private readonly supabase: SupabaseService;

  constructor(
    db: DbClient,
    supabase: SupabaseService = new SupabaseService(),
  ) {
    this.db = db;
    this.supabase = supabase;
  }

  public sanitizeUser(user: UserRecord): SafeUser {
    const {
      password: _pw,
      token: _tk,
      verifyTokenExpiry: _exp,
      savedPenginapanIds: _savedIds,
      ...safe
    } = user;
    return safe;
  }

  public async registerUser(input: RegisterInput): Promise<SafeUser> {
    const nama = input.nama?.trim();
    const username = input.username?.trim();
    const email = input.email?.trim().toLowerCase();
    const password = input.password;

    if (!nama || !username || !email || !password) {
      throw new ServiceError(
        400,
        'Name, username, email, and password are required.',
      );
    }

    if (password.length < 6) {
      throw new ServiceError(
        400,
        'Password must be at least 6 characters long.',
      );
    }

    const requestedRole = (input.role || 'user').toLowerCase();
    if (requestedRole === 'superadmin') {
      throw new ServiceError(403, 'Cannot self-register as superadmin.');
    }
    const assignedRole = requestedRole === 'admin' ? 'admin' : 'user';

    const existingUser = await this.db.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      throw new ServiceError(400, 'Username or email already exists.');
    }

    const hashedPassword = hashPassword(password);
    const emailVerifyToken = generateCryptoToken();

    const newUser = await this.db.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          nama,
          username,
          email,
          password: hashedPassword,
          role: assignedRole,
          address: input.address || null,
          tanggalLahir: input.tanggalLahir ? new Date(input.tanggalLahir) : null,
          isVerified: !mailHelper.isSmtpEnabled(),
          token: emailVerifyToken,
          verifyTokenExpiry: new Date(Date.now() + 20 * 60 * 1000),
        },
      });

      await tx.balance.create({
        data: {
          userId: user.id,
          saldo: 0,
        },
      });

      return user;
    });

    const verifyUrl = `${appConfig.frontendUrl}/verify-email?token=${emailVerifyToken}`;
    await sendEmailTemplate(
      email,
      'Verify Your Email - Sleep',
      {
        name: nama,
        title: 'Verify Your Email',
        message:
          'Thank you for registering. Please click the button below to verify your email address. This link expires in 20 minutes.',
        link: verifyUrl,
        buttonText: 'Verify Email',
        email,
      },
      'VerifyEmail',
    );

    return this.sanitizeUser(newUser);
  }

  public async loginUser(
    input: LoginInput,
  ): Promise<{ user: SafeUser; token: string }> {
    const email = input.email?.trim().toLowerCase();
    const password = input.password;

    if (!email || !password) {
      throw new ServiceError(400, 'Email and password are required.');
    }

    const user = await this.db.user.findUnique({
      where: { email },
      include: { balance: true },
    });

    if (!user || !comparePassword(password, user.password)) {
      throw new ServiceError(401, 'Invalid email or password.');
    }

    const updateData: Record<string, unknown> = {};
    if (!user.password.startsWith('100000$')) {
      updateData.password = hashPassword(password);
    }

    if (!user.isVerified) {
      if (mailHelper.isSmtpEnabled()) {
        throw new ServiceError(
          403,
          'Please verify your email address before signing in.',
        );
      }
      updateData.isVerified = true;
    }

    if (Object.keys(updateData).length > 0) {
      await this.db.user.update({
        where: { id: user.id },
        data: updateData,
      });
    }

    const token = createToken(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      Boolean(input.keepLogin),
    );

    return { user: this.sanitizeUser(user), token };
  }

  public async loginOAuth(
    accessToken: string,
  ): Promise<{ user: SafeUser; token: string }> {
    if (!accessToken) {
      throw new ServiceError(400, 'Supabase access token is required.');
    }

    if (!this.supabase.isEnabled()) {
      throw new ServiceError(
        503,
        'Supabase OAuth is not configured on the server.',
      );
    }

    const profile = await this.supabase.verifyToken(accessToken);
    if (!profile) {
      throw new ServiceError(401, 'Invalid or expired Supabase OAuth token.');
    }

    let user = await this.db.user.findUnique({
      where: { email: profile.email },
      include: { balance: true },
    });

    if (!user) {
      const baseUsername = profile.email
        .split('@')[0]
        .replace(/[^a-zA-Z0-9_]/g, '')
        .slice(0, 20) || 'user';
      const uniqueUsername = `${baseUsername}_${generateCryptoToken(3)}`;
      const randomPassword = hashPassword(generateCryptoToken(24));

      user = await this.db.$transaction(async (tx) => {
        const created = await tx.user.create({
          data: {
            nama: profile.name,
            username: uniqueUsername,
            email: profile.email,
            password: randomPassword,
            role: 'user',
            profileImage: profile.avatarUrl,
            isVerified: true,
          },
        });

        await tx.balance.create({
          data: {
            userId: created.id,
            saldo: 0,
          },
        });

        const withBalance = await tx.user.findUnique({
          where: { id: created.id },
          include: { balance: true },
        });
        return withBalance || created;
      });
    } else if (!user.isVerified) {
      // Prevent pre-account takeover when an attacker pre-registered an unverified email
      user = await this.db.user.update({
        where: { id: user.id },
        data: {
          password: hashPassword(generateCryptoToken(24)),
          isVerified: true,
          token: null,
          verifyTokenExpiry: null,
          ...(profile.avatarUrl && !user.profileImage
            ? { profileImage: profile.avatarUrl }
            : {}),
        },
        include: { balance: true },
      });
    } else if (profile.avatarUrl && !user.profileImage) {
      user = await this.db.user.update({
        where: { id: user.id },
        data: { profileImage: profile.avatarUrl },
        include: { balance: true },
      });
    }

    const token = createToken(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      true,
    );

    return { user: this.sanitizeUser(user), token };
  }

  public async keepLogin(
    userId: string,
  ): Promise<{ user: SafeUser; token: string }> {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      include: { balance: true },
    });

    if (!user) {
      throw new ServiceError(404, 'User not found.');
    }

    const token = jwtHelper.signToken(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      '1d',
    );

    return { user: this.sanitizeUser(user), token };
  }

  public async forgotPassword(emailInput?: string): Promise<void> {
    const email = emailInput?.trim().toLowerCase();
    if (!email) {
      throw new ServiceError(400, 'Email is required.');
    }

    const user = await this.db.user.findUnique({ where: { email } });
    if (!user) {
      return;
    }

    const resetToken = jwtHelper.signToken(
      { id: user.id, email: user.email, purpose: 'reset-password' },
      '15m',
    );

    await this.db.user.update({
      where: { id: user.id },
      data: {
        token: resetToken,
        verifyTokenExpiry: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    const resetUrl = `${appConfig.frontendUrl}/reset-password?token=${resetToken}`;
    await sendEmailTemplate(
      user.email,
      'Reset Your Password - Sleep',
      {
        name: user.nama,
        title: 'Reset Your Password',
        message:
          'We received a password reset request for your account. Click the button below to choose a new password. This link expires in 15 minutes.',
        link: resetUrl,
        buttonText: 'Reset Password',
        email: user.email,
      },
      'ResetPass',
    );
  }

  public async resetPassword(token?: string, newPassword?: string): Promise<void> {
    if (!token || !newPassword) {
      throw new ServiceError(400, 'Token and new password are required.');
    }

    if (newPassword.length < 6) {
      throw new ServiceError(
        400,
        'Password must be at least 6 characters long.',
      );
    }

    let decoded: TokenPayload;
    try {
      decoded = jwtHelper.verifyToken<TokenPayload>(token);
    } catch {
      throw new ServiceError(400, 'Invalid or expired reset token.');
    }

    if (decoded.purpose !== 'reset-password' || !decoded.id) {
      throw new ServiceError(400, 'Invalid password reset token.');
    }

    const user = await this.db.user.findUnique({ where: { id: decoded.id } });
    if (!user || user.token !== token) {
      throw new ServiceError(400, 'Reset token has already been used or revoked.');
    }

    if (user.verifyTokenExpiry && user.verifyTokenExpiry < new Date()) {
      throw new ServiceError(400, 'Reset token has expired.');
    }

    const hashedPassword = hashPassword(newPassword);
    await this.db.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        token: null,
        verifyTokenExpiry: null,
      },
    });
  }

  public async verifyEmail(token?: string): Promise<void> {
    if (!token) {
      throw new ServiceError(400, 'Verification token is required.');
    }

    const user = await this.db.user.findFirst({ where: { token } });
    if (!user) {
      throw new ServiceError(404, 'Verification token not found or already used.');
    }

    if (user.verifyTokenExpiry && user.verifyTokenExpiry < new Date()) {
      throw new ServiceError(
        400,
        'Verification link has expired. Please request a new one.',
      );
    }

    await this.db.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        token: null,
        verifyTokenExpiry: null,
      },
    });
  }
}
