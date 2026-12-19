import fs from 'fs/promises';
import {
  CategoryRecord,
  DbClient,
  DestinationRecord,
  PropertyRecord,
  WhereFilter,
} from '../types/db.types';
import { ServiceError } from '../utils/service-error';
import { MediaService } from './media.service';
import { SupabaseService } from './supabase.service';

export interface RoomInput {
  maxKasur: number | string;
  maxAdult: number | string;
  maxChild?: number | string;
  maxKamar: number | string;
  harga: number | string;
  hargaPerChild?: number | string;
}

export interface PropertyInput {
  title?: string;
  kategoriPenginapanId?: string;
  kategoriDestinasiId?: string;
  address?: string;
  description?: string;
  umurPenginapan?: number | string;
  rules?: string;
  faq?: string;
  image?: string[];
  fasilitas?: string[];
  kamar?: RoomInput[];
}

export interface PropertyFilter {
  kategoriPenginapanId?: string;
  kategoriDestinasiId?: string;
  search?: string;
  adminId?: string;
  limit?: number;
  offset?: number;
}

export class PenginapanService {
  private readonly db: DbClient;
  private readonly media: MediaService;
  private readonly supabase: SupabaseService;

  constructor(
    db: DbClient,
    media: MediaService = new MediaService(),
    supabase: SupabaseService = new SupabaseService(),
  ) {
    this.db = db;
    this.media = media;
    this.supabase = supabase;
  }

  private async resolveImages(
    files?: Express.Multer.File[],
    rawImages?: string[],
  ): Promise<string[]> {
    if (files && files.length > 0) {
      const urls: string[] = [];
      for (const file of files) {
        let url = `/api/uploads/${file.filename}`;
        if (this.supabase.isEnabled()) {
          const buffer = await fs.readFile(file.path).catch(() => null);
          if (buffer) {
            const cloudUrl = await this.supabase.uploadFile(
              `properties/${file.filename}`,
              buffer,
              file.mimetype,
            );
            if (cloudUrl) url = cloudUrl;
          }
        }
        urls.push(url);
      }
      return urls;
    }

    if (rawImages && Array.isArray(rawImages) && rawImages.length > 0) {
      const validUrls = rawImages.filter((url) => this.media.isSafeUrl(url));
      if (validUrls.length !== rawImages.length) {
        throw new ServiceError(
          400,
          'Image URLs must be local paths or allowlisted HTTPS URLs.',
        );
      }
      return validUrls;
    }

    throw new ServiceError(400, 'At least 1 property image is required.');
  }

  private validatePropertyFields(input: PropertyInput): void {
    if (
      !input.title?.trim() ||
      !input.kategoriPenginapanId ||
      !input.kategoriDestinasiId ||
      !input.address?.trim()
    ) {
      throw new ServiceError(
        400,
        'Title, property category, destination, and address are required.',
      );
    }
    if (!input.description?.trim()) {
      throw new ServiceError(400, 'Property description is required.');
    }
    if (!input.rules?.trim()) {
      throw new ServiceError(400, 'Property rules are required.');
    }
    if (!input.faq?.trim()) {
      throw new ServiceError(400, 'Property FAQ is required.');
    }
    const age = Number(input.umurPenginapan);
    if (!Number.isFinite(age) || age < 1) {
      throw new ServiceError(400, 'Property age must be at least 1 year.');
    }
    if (!Array.isArray(input.fasilitas) || input.fasilitas.length === 0) {
      throw new ServiceError(400, 'At least 1 facility must be selected.');
    }
    if (!Array.isArray(input.kamar) || input.kamar.length === 0) {
      throw new ServiceError(400, 'Room configuration is required.');
    }
    if (input.kamar.length > 1) {
      throw new ServiceError(
        400,
        'Each property can have at most 1 room configuration.',
      );
    }

    for (const room of input.kamar) {
      if (Number(room.maxKasur) < 1) {
        throw new ServiceError(400, 'Minimum bed capacity is 1.');
      }
      if (Number(room.maxAdult) < 1) {
        throw new ServiceError(400, 'Minimum adult capacity is 1.');
      }
      if (Number(room.maxKamar) < 1) {
        throw new ServiceError(400, 'Minimum room count is 1.');
      }
      if (Number(room.harga) < 1) {
        throw new ServiceError(400, 'Room price must be greater than 0.');
      }
      if (room.maxChild !== undefined && Number(room.maxChild) < 0) {
        throw new ServiceError(400, 'Child capacity cannot be negative.');
      }
      if (room.hargaPerChild !== undefined && Number(room.hargaPerChild) < 0) {
        throw new ServiceError(400, 'Extra child price cannot be negative.');
      }
    }
  }

  public async createProperty(
    actorId: string,
    actorRole: string,
    input: PropertyInput,
    files?: Express.Multer.File[],
  ): Promise<PropertyRecord> {
    if (actorRole === 'superadmin') {
      throw new ServiceError(403, 'Superadmin cannot create properties.');
    }
    if (actorRole !== 'admin') {
      throw new ServiceError(403, 'Only admin hosts can create properties.');
    }

    this.validatePropertyFields(input);
    const imageUrls = await this.resolveImages(files, input.image);

    return this.db.penginapan.create({
      data: {
        userId: actorId,
        title: input.title!.trim(),
        kategoriPenginapanId: input.kategoriPenginapanId!,
        kategoriDestinasiId: input.kategoriDestinasiId!,
        address: input.address!.trim(),
        description: input.description!.trim(),
        umurPenginapan: Number(input.umurPenginapan),
        rules: input.rules!.trim(),
        faq: input.faq!.trim(),
        image: imageUrls,
        kategoriFasilitas: {
          create: input.fasilitas!.map((f) => ({ nama: f.trim() })),
        },
        kategoriKamar: {
          create: input.kamar!.map((k) => ({
            maxKasur: Number(k.maxKasur),
            maxAdult: Number(k.maxAdult),
            maxChild: Number(k.maxChild ?? 0),
            maxKamar: Number(k.maxKamar || 1),
            harga: Number(k.harga),
            hargaPerChild: Number(k.hargaPerChild || 0),
          })),
        },
      },
      include: {
        kategoriPenginapan: true,
        kategoriDestinasi: true,
        kategoriFasilitas: true,
        kategoriKamar: true,
      },
    });
  }

  public async getProperties(filter: PropertyFilter): Promise<PropertyRecord[]> {
    const whereClause: WhereFilter = {};

    if (filter.adminId) {
      const requestingUser = await this.db.user.findUnique({
        where: { id: filter.adminId },
      });
      if (requestingUser && requestingUser.role !== 'superadmin') {
        whereClause.userId = filter.adminId;
      }
    }

    if (filter.kategoriPenginapanId) {
      whereClause.kategoriPenginapanId = filter.kategoriPenginapanId;
    }
    if (filter.kategoriDestinasiId) {
      whereClause.kategoriDestinasiId = filter.kategoriDestinasiId;
    }
    if (filter.search) {
      whereClause.OR = [
        { title: { contains: filter.search, mode: 'insensitive' } },
        { address: { contains: filter.search, mode: 'insensitive' } },
      ];
    }

    const skip =
      typeof filter.offset === 'number' && filter.offset > 0
        ? Math.floor(filter.offset)
        : undefined;
    const take =
      typeof filter.limit === 'number' && filter.limit > 0
        ? Math.min(200, Math.floor(filter.limit))
        : undefined;

    return this.db.penginapan.findMany({
      where: whereClause,
      ...(skip !== undefined ? { skip } : {}),
      ...(take !== undefined ? { take } : {}),
      include: {
        kategoriPenginapan: true,
        kategoriDestinasi: true,
        kategoriFasilitas: true,
        kategoriKamar: true,
        reviews: true,
      },
    });
  }

  public async getPropertyById(id: string): Promise<PropertyRecord> {
    const property = await this.db.penginapan.findUnique({
      where: { id },
      include: {
        kategoriPenginapan: true,
        kategoriDestinasi: true,
        kategoriFasilitas: true,
        kategoriKamar: true,
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                nama: true,
                username: true,
              },
            },
          },
        },
        cupons: true,
      },
    });

    if (!property) {
      throw new ServiceError(404, 'Property not found.');
    }

    return property;
  }

  public async updateProperty(
    id: string,
    actorId: string,
    actorRole: string,
    input: PropertyInput,
    files?: Express.Multer.File[],
  ): Promise<PropertyRecord> {
    if (actorRole === 'superadmin') {
      throw new ServiceError(403, 'Superadmin cannot update properties.');
    }

    const existing = await this.db.penginapan.findUnique({ where: { id } });
    if (!existing) {
      throw new ServiceError(404, 'Property not found.');
    }
    if (existing.userId !== actorId) {
      throw new ServiceError(403, 'You do not own this property.');
    }

    this.validatePropertyFields(input);
    const imageUrls = await this.resolveImages(files, input.image);

    const existingRoom = await this.db.kategoriKamar.findFirst({
      where: { penginapanId: id },
    });
    const roomInput = input.kamar![0];

    await this.db.kategoriFasilitas.deleteMany({ where: { penginapanId: id } });

    if (existingRoom) {
      await this.db.kategoriKamar.update({
        where: { id: existingRoom.id },
        data: {
          maxKasur: Number(roomInput.maxKasur),
          maxAdult: Number(roomInput.maxAdult),
          maxChild: Number(roomInput.maxChild ?? 0),
          maxKamar: Number(roomInput.maxKamar || 1),
          harga: Number(roomInput.harga),
          hargaPerChild: Number(roomInput.hargaPerChild || 0),
        },
      });
    } else {
      await this.db.kategoriKamar.create({
        data: {
          penginapanId: id,
          maxKasur: Number(roomInput.maxKasur),
          maxAdult: Number(roomInput.maxAdult),
          maxChild: Number(roomInput.maxChild ?? 0),
          maxKamar: Number(roomInput.maxKamar || 1),
          harga: Number(roomInput.harga),
          hargaPerChild: Number(roomInput.hargaPerChild || 0),
        },
      });
    }

    return this.db.penginapan.update({
      where: { id },
      data: {
        title: input.title!.trim(),
        kategoriPenginapanId: input.kategoriPenginapanId!,
        kategoriDestinasiId: input.kategoriDestinasiId!,
        address: input.address!.trim(),
        description: input.description!.trim(),
        umurPenginapan: Number(input.umurPenginapan),
        rules: input.rules!.trim(),
        faq: input.faq!.trim(),
        image: imageUrls,
        kategoriFasilitas: {
          create: input.fasilitas!.map((f) => ({ nama: f.trim() })),
        },
      },
      include: {
        kategoriPenginapan: true,
        kategoriDestinasi: true,
        kategoriFasilitas: true,
        kategoriKamar: true,
      },
    });
  }

  public async deleteProperty(
    id: string,
    actorId: string,
    actorRole: string,
  ): Promise<void> {
    if (actorRole === 'superadmin') {
      throw new ServiceError(403, 'Superadmin cannot delete properties.');
    }

    const existing = await this.db.penginapan.findUnique({ where: { id } });
    if (!existing) {
      throw new ServiceError(404, 'Property not found.');
    }
    if (existing.userId !== actorId) {
      throw new ServiceError(403, 'You do not own this property.');
    }

    await this.db.$transaction([
      this.db.kategoriFasilitas.deleteMany({ where: { penginapanId: id } }),
      this.db.review.deleteMany({ where: { penginapanId: id } }),
      this.db.cupon.deleteMany({ where: { penginapanId: id } }),
      this.db.transaksiPenginapan.deleteMany({ where: { penginapanId: id } }),
      this.db.kategoriKamar.deleteMany({ where: { penginapanId: id } }),
      this.db.penginapan.delete({ where: { id } }),
    ]);
  }

  public async getCategories(): Promise<CategoryRecord[]> {
    return this.db.kategoriPenginapan.findMany();
  }

  public async getDestinations(): Promise<DestinationRecord[]> {
    return this.db.kategoriDestinasi.findMany();
  }

  public async createDestination(
    negara?: string,
    provinsi?: string,
    daerah?: string,
  ): Promise<DestinationRecord> {
    if (!negara?.trim() || !provinsi?.trim() || !daerah?.trim()) {
      throw new ServiceError(
        400,
        'Country, province, and area are required.',
      );
    }

    const existing = await this.db.kategoriDestinasi.findFirst({
      where: {
        negara: negara.trim(),
        provinsi: provinsi.trim(),
        daerah: daerah.trim(),
      },
    });
    if (existing) return existing;

    return this.db.kategoriDestinasi.create({
      data: {
        negara: negara.trim(),
        provinsi: provinsi.trim(),
        daerah: daerah.trim(),
      },
    });
  }
}
