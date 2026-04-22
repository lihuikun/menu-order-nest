import { Injectable } from '@nestjs/common';
import { ParseMediaResponseDto } from '../dto/parse-media-response.dto';

interface CacheEntry {
  expireAt: number;
  value: ParseMediaResponseDto;
}

@Injectable()
export class ParseCacheService {
  private readonly store = new Map<string, CacheEntry>();

  get(key: string): ParseMediaResponseDto | null {
    const entry = this.store.get(key);
    if (!entry) {
      return null;
    }
    if (Date.now() > entry.expireAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  set(key: string, value: ParseMediaResponseDto, ttlMs: number): void {
    this.store.set(key, { value, expireAt: Date.now() + ttlMs });
  }
}
