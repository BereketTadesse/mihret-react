import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContentEntry } from './content-entry.entity';

export const CONTENT_KEYS = { home: 'home', site: 'site' } as const;

@Injectable()
export class ContentStoreService {
  constructor(@InjectRepository(ContentEntry) private readonly repo: Repository<ContentEntry>) {}

  async get<T>(key: string, fallback: T): Promise<T> {
    const entry = await this.repo.findOneBy({ key });
    return entry ? (entry.data as T) : fallback;
  }

  async set<T>(key: string, data: T): Promise<T> {
    await this.repo.save({ key, data });
    return data;
  }
}
