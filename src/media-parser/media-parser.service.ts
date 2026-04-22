import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ParseShareDto } from './dto/parse-share.dto';
import { resolvePlatformAlias } from './utils/platform-alias.util';
import { ParseErrorCode, SupportedPlatform } from './constants/parse-error-code';
import { ParseMediaResponseDto } from './dto/parse-media-response.dto';
import { ParseAudit } from './entities/parse-audit.entity';
import { PlatformRouterService } from './router/platform-router.service';
import { ComplianceService } from './compliance/compliance.service';
import { ParseCacheService } from './stability/cache.service';
import { ParseRateLimitService } from './stability/rate-limit.service';
import { CircuitBreakerService } from './stability/circuit-breaker.service';
import { ParseMetricsService } from './stability/metrics.service';
import { MetricSnapshot } from './stability/metrics.service';

@Injectable()
export class MediaParserService {
  constructor(
    private readonly routerService: PlatformRouterService,
    private readonly complianceService: ComplianceService,
    private readonly cacheService: ParseCacheService,
    private readonly rateLimitService: ParseRateLimitService,
    private readonly circuitBreakerService: CircuitBreakerService,
    private readonly metricsService: ParseMetricsService,
    @InjectRepository(ParseAudit)
    private readonly parseAuditRepository: Repository<ParseAudit>,
  ) {}

  /**
   * 按「分享链接 + 平台」解析（平台可为 douyin / 抖音 等别名）
   */
  async parseShare(dto: ParseShareDto, clientIp: string, userAgent: string): Promise<ParseMediaResponseDto> {
    const startedAt = Date.now();
    const requestId = `req_${Date.now()}`;
    const riskFlags = this.complianceService.preCheckInput(dto.url);

    const normalizedUrl = this.extractFirstUrl(dto.url) || this.normalizeBareUrl(dto.url);
    if (!normalizedUrl) {
      throw new BadRequestException({
        code: ParseErrorCode.PARSE_FAILED,
        message: '未提取到有效链接',
      });
    }

    this.rateLimitService.check(`${clientIp}:${userAgent?.slice(0, 32) || 'unknown'}`);

    const platform = resolvePlatformAlias(dto.platform);
    if (!platform) {
      await this.saveAudit(requestId, normalizedUrl, 'failed', clientIp, ParseErrorCode.UNSUPPORTED_PLATFORM, riskFlags, dto.platform);
      throw new BadRequestException({
        code: ParseErrorCode.UNSUPPORTED_PLATFORM,
        message: '不支持的平台，请使用：douyin/抖音、kuaishou/快手、xiaohongshu/小红书、bilibili/b站、weibo/微博',
      });
    }

    const parser = this.routerService.getParser(platform);
    if (!parser) {
      throw new BadRequestException({
        code: ParseErrorCode.UNSUPPORTED_PLATFORM,
        message: '该平台解析器未注册',
      });
    }

    if (!parser.canHandle(normalizedUrl)) {
      throw new BadRequestException({
        code: ParseErrorCode.PARSE_FAILED,
        message: '链接与所选平台不一致，请检查 platform 或链接是否正确',
      });
    }

    if (!this.circuitBreakerService.canPass(platform)) {
      throw new ServiceUnavailableException({
        code: ParseErrorCode.PARSE_FAILED,
        message: '平台解析服务暂时不可用，请稍后重试',
      });
    }

    const cacheKey = `${platform}:${normalizedUrl}`;
    const cached = this.cacheService.get(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const result = await parser.parse({ normalizedUrl, rawInput: dto.url });
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
      const response: ParseMediaResponseDto = {
        ...result,
        expiresAt,
        riskFlags,
      };
      this.cacheService.set(cacheKey, response, 10 * 60 * 1000);
      this.circuitBreakerService.recordSuccess(platform);
      this.metricsService.recordSuccess(Date.now() - startedAt);
      await this.saveAudit(requestId, normalizedUrl, 'success', clientIp, undefined, riskFlags, platform);
      return response;
    } catch (err) {
      if (err instanceof BadRequestException) {
        throw err;
      }
      this.circuitBreakerService.recordFailure(platform);
      this.metricsService.recordFailure(Date.now() - startedAt);
      await this.saveAudit(requestId, normalizedUrl, 'failed', clientIp, ParseErrorCode.PARSE_FAILED, riskFlags, platform);
      throw new BadRequestException({
        code: ParseErrorCode.PARSE_FAILED,
        message: '解析失败，请稍后重试',
      });
    }
  }

  getMetrics(): MetricSnapshot {
    return this.metricsService.snapshot();
  }

  private extractFirstUrl(rawInput: string): string | null {
    const match = rawInput.match(/https?:\/\/[^\s]+/i);
    return match ? match[0] : null;
  }

  /** 仅输入 www.xxx 时补全协议 */
  private normalizeBareUrl(text: string): string | null {
    const t = text.trim();
    if (/^https?:\/\//i.test(t)) {
      return t;
    }
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(t)) {
      return `https://${t}`;
    }
    return null;
  }

  private async saveAudit(
    requestId: string,
    normalizedUrl: string,
    status: string,
    clientIp: string,
    errorCode?: string,
    riskFlags?: string[],
    platformLabel?: string | SupportedPlatform,
  ): Promise<void> {
    try {
      const platformStr =
        typeof platformLabel === 'string'
          ? platformLabel
          : platformLabel ?? this.routerService.detectPlatform(normalizedUrl) ?? 'unknown';
      const audit = this.parseAuditRepository.create({
        requestId,
        platform: String(platformStr),
        status,
        normalizedUrl,
        clientIp,
        errorCode,
        riskFlags,
      });
      await this.parseAuditRepository.save(audit);
    } catch {
      // 审计写入失败不应影响解析结果返回
    }
  }
}
