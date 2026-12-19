import fs from 'fs/promises';
import { DbClient, UserRecord } from '../types/db.types';
import { ServiceError } from '../utils/service-error';
import { SafeUser } from './auth.service';
import { SupabaseService } from './supabase.service';

export interface ProfileInput {
  nama?: string;
  address?: string;
  tanggalLahir?: string;
}

export class UserService {
  private readonly db: DbClient;
  private readonly supabase: SupabaseService;

  constructor(
    db: DbClient,
    supabase: SupabaseService = new SupabaseService(),
  ) {
    this.db = db;
    this.supabase = supabase;
  }

  private sanitizeUser(user: UserRecord): SafeUser {
    const {
      password: _pw,
      token: _tk,
      verifyTokenExpiry: _exp,
      savedPenginapanIds: _savedIds,
      ...safe
    } = user;
    return safe;
  }

  public async getUsers(): Promise<Partial<UserRecord>[]> {
    return this.db.user.findMany({
      select: {
        id: true,
        nama: true,
        username: true,
        email: true,
        role: true,
        address: true,
        tanggalLahir: true,
        profileImage: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  public async getUserById(
    targetId: string,
    actorId: string,
    actorRole: string,
  ): Promise<SafeUser> {
    if (
      targetId !== actorId &&
      actorRole !== 'admin' &&
      actorRole !== 'superadmin'
    ) {
      throw new ServiceError(403, 'You can only view your own profile.');
    }

    const user = await this.db.user.findUnique({
      where: { id: targetId },
      include: {
        balance: true,
        reviews: true,
        savedPenginapan: true,
      },
    });

    if (!user) {
      throw new ServiceError(404, 'User not found.');
    }

    return this.sanitizeUser(user);
  }

  public async updateProfile(
    targetId: string,
    actorId: string,
    input: ProfileInput,
    file?: Express.Multer.File,
  ): Promise<SafeUser> {
    if (targetId !== actorId) {
      throw new ServiceError(403, 'You can only update your own profile.');
    }

    const userExists = await this.db.user.findUnique({ where: { id: targetId } });
    if (!userExists) {
      throw new ServiceError(404, 'User not found.');
    }

    let profileImageUrl: string | undefined;
    if (file) {
      profileImageUrl = `/api/uploads/${file.filename}`;
      if (this.supabase.isEnabled()) {
        const buffer = await fs.readFile(file.path).catch(() => null);
        if (buffer) {
          const uploadedUrl = await this.supabase.uploadFile(
            `avatars/${file.filename}`,
            buffer,
            file.mimetype,
          );
          if (uploadedUrl) {
            profileImageUrl = uploadedUrl;
          }
        }
      }
    }

    const updatedUser = await this.db.user.update({
      where: { id: targetId },
      data: {
        ...(input.nama !== undefined && { nama: input.nama.trim() }),
        ...(input.address !== undefined && { address: input.address.trim() }),
        tanggalLahir: input.tanggalLahir
          ? new Date(input.tanggalLahir)
          : undefined,
        ...(profileImageUrl && { profileImage: profileImageUrl }),
      },
      include: {
        balance: true,
      },
    });

    return this.sanitizeUser(updatedUser);
  }

  public async saveProperty(
    targetId: string,
    actorId: string,
    propertyId?: string,
  ): Promise<SafeUser> {
    if (targetId !== actorId) {
      throw new ServiceError(403, 'You can only modify your own saved stays.');
    }
    if (!propertyId) {
      throw new ServiceError(400, 'Property ID is required.');
    }

    const property = await this.db.penginapan.findUnique({
      where: { id: propertyId },
    });
    if (!property) {
      throw new ServiceError(404, 'Property not found.');
    }

    const updatedUser = await this.db.user.update({
      where: { id: targetId },
      data: {
        savedPenginapan: {
          connect: { id: propertyId },
        },
      },
      include: {
        savedPenginapan: true,
      },
    });

    return this.sanitizeUser(updatedUser);
  }

  public async unsaveProperty(
    targetId: string,
    actorId: string,
    propertyId?: string,
  ): Promise<SafeUser> {
    if (targetId !== actorId) {
      throw new ServiceError(403, 'You can only modify your own saved stays.');
    }
    if (!propertyId) {
      throw new ServiceError(400, 'Property ID is required.');
    }

    const updatedUser = await this.db.user.update({
      where: { id: targetId },
      data: {
        savedPenginapan: {
          disconnect: { id: propertyId },
        },
      },
      include: {
        savedPenginapan: true,
      },
    });

    return this.sanitizeUser(updatedUser);
  }
}
