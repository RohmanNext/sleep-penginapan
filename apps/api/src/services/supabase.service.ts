import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { appConfig } from '../config';

export interface SupabaseProfile {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
}

export class SupabaseService {
  private readonly client: SupabaseClient | null;

  constructor() {
    const key = appConfig.supabaseServiceKey || appConfig.supabaseAnonKey;
    if (appConfig.supabaseUrl && key) {
      this.client = createClient(appConfig.supabaseUrl, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    } else {
      this.client = null;
    }
  }

  public isEnabled(): boolean {
    return this.client !== null;
  }

  public async verifyToken(accessToken: string): Promise<SupabaseProfile | null> {
    if (!this.client || !accessToken) {
      return null;
    }
    const { data, error } = await this.client.auth.getUser(accessToken);
    if (error || !data.user || !data.user.email) {
      return null;
    }
    return this.mapUser(data.user);
  }

  public async uploadFile(
    fileName: string,
    buffer: Buffer,
    contentType: string,
  ): Promise<string | null> {
    if (!this.client || !appConfig.supabaseServiceKey) {
      return null;
    }
    const bucket = appConfig.supabaseBucket;
    const { error } = await this.client.storage
      .from(bucket)
      .upload(fileName, buffer, { contentType, upsert: false });

    if (error) {
      return null;
    }
    const { data } = this.client.storage.from(bucket).getPublicUrl(fileName);
    return data.publicUrl || null;
  }

  private mapUser(user: User): SupabaseProfile {
    const meta = (user.user_metadata || {}) as Record<string, unknown>;
    const rawName =
      meta.full_name || meta.name || meta.user_name || user.email?.split('@')[0];
    const rawAvatar = meta.avatar_url || meta.picture;
    return {
      id: user.id,
      email: String(user.email || '').toLowerCase(),
      name: typeof rawName === 'string' && rawName.trim() ? rawName.trim() : 'Guest User',
      avatarUrl: typeof rawAvatar === 'string' ? rawAvatar : null,
    };
  }
}
