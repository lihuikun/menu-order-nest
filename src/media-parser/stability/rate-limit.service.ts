import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ParseErrorCode } from '../constants/parse-error-code';

interface LimitState {
  count: number;
  resetAt: number;
}

@Injectable()
export class ParseRateLimitService {
  private readonly state = new Map<string, LimitState>();
  private readonly limit = 30;
  private readonly windowMs = 60 * 1000;

  check(key: string): void {
    const now = Date.now();
    const current = this.state.get(key);
    if (!current || now > current.resetAt) {
      this.state.set(key, { count: 1, resetAt: now + this.windowMs });
      return;
    }
    if (current.count >= this.limit) {
      throw new HttpException(
        {
          code: ParseErrorCode.RATE_LIMITED,
          message: '请求过于频繁，请稍后再试',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    current.count += 1;
    this.state.set(key, current);
  }
}
