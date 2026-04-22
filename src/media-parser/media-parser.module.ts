import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MediaParserService } from './media-parser.service';
import { ParseAudit } from './entities/parse-audit.entity';
import { PlatformRouterService } from './router/platform-router.service';
import { ComplianceService } from './compliance/compliance.service';
import { ParseCacheService } from './stability/cache.service';
import { ParseRateLimitService } from './stability/rate-limit.service';
import { CircuitBreakerService } from './stability/circuit-breaker.service';
import { ParseMetricsService } from './stability/metrics.service';
import { DouyinParser } from './parsers/douyin.parser';
import { KuaishouParser } from './parsers/kuaishou.parser';
import { XiaohongshuParser } from './parsers/xiaohongshu.parser';
import { BilibiliParser } from './parsers/bilibili.parser';
import { WeiboParser } from './parsers/weibo.parser';

@Module({
  imports: [TypeOrmModule.forFeature([ParseAudit])],
  controllers: [],
  providers: [
    MediaParserService,
    PlatformRouterService,
    ComplianceService,
    ParseCacheService,
    ParseRateLimitService,
    CircuitBreakerService,
    ParseMetricsService,
    DouyinParser,
    KuaishouParser,
    XiaohongshuParser,
    BilibiliParser,
    WeiboParser,
  ],
  exports: [MediaParserService],
})
export class MediaParserModule {}
