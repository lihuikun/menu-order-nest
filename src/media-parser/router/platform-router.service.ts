import { Injectable } from '@nestjs/common';
import { SupportedPlatform } from '../constants/parse-error-code';
import { PlatformParser } from '../interfaces/parser.interface';
import { BilibiliParser } from '../parsers/bilibili.parser';
import { DouyinParser } from '../parsers/douyin.parser';
import { KuaishouParser } from '../parsers/kuaishou.parser';
import { WeiboParser } from '../parsers/weibo.parser';
import { XiaohongshuParser } from '../parsers/xiaohongshu.parser';

@Injectable()
export class PlatformRouterService {
  private readonly parsers: PlatformParser[];

  constructor(
    private readonly douyinParser: DouyinParser,
    private readonly kuaishouParser: KuaishouParser,
    private readonly xiaohongshuParser: XiaohongshuParser,
    private readonly bilibiliParser: BilibiliParser,
    private readonly weiboParser: WeiboParser,
  ) {
    this.parsers = [
      this.douyinParser,
      this.kuaishouParser,
      this.xiaohongshuParser,
      this.bilibiliParser,
      this.weiboParser,
    ];
  }

  detectPlatform(url: string): SupportedPlatform | null {
    const parser = this.parsers.find((item) => item.canHandle(url));
    return parser?.platform ?? null;
  }

  getParser(platform: SupportedPlatform): PlatformParser | null {
    return this.parsers.find((item) => item.platform === platform) ?? null;
  }
}
