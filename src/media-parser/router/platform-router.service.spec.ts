import { BilibiliParser } from '../parsers/bilibili.parser';
import { DouyinParser } from '../parsers/douyin.parser';
import { KuaishouParser } from '../parsers/kuaishou.parser';
import { WeiboParser } from '../parsers/weibo.parser';
import { XiaohongshuParser } from '../parsers/xiaohongshu.parser';
import { PlatformRouterService } from './platform-router.service';

describe('PlatformRouterService', () => {
  let service: PlatformRouterService;

  beforeEach(() => {
    service = new PlatformRouterService(
      new DouyinParser(),
      new KuaishouParser(),
      new XiaohongshuParser(),
      new BilibiliParser(),
      new WeiboParser(),
    );
  });

  it('should detect douyin platform', () => {
    expect(service.detectPlatform('https://v.douyin.com/abc')).toBe('douyin');
  });

  it('should return null for unsupported domain', () => {
    expect(service.detectPlatform('https://example.com/abc')).toBeNull();
  });
});
