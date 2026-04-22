import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import * as crypto from 'crypto';
import * as dotenv from 'dotenv';

dotenv.config();
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  private readonly secretKey: Buffer;

  constructor() {
    this.secretKey = crypto
      .createHash('sha256')
      .update(process.env.CRYPTO_KEY || 'default_key')
      .digest();
  }

  private encryptData(data: unknown): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', this.secretKey, iv);
    let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'base64');
    encrypted += cipher.final('base64');
    return `${iv.toString('base64')}:${encrypted}`;
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        const isSSE = context
          ?.switchToHttp()
          ?.getRequest()
          ?.headers?.accept
          ?.includes('text/event-stream') || false;
        const encryptedData = process.env.CRYPTO_KEY && !isSSE
          ? this.encryptData(data)
          : data;
        return { code: 200, msg: 'success', data: encryptedData };
      }),
    );
  }
}
