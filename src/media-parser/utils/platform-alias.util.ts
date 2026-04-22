import { SupportedPlatform } from '../constants/parse-error-code';

const ALIAS_TO_PLATFORM: Record<string, SupportedPlatform> = {
  douyin: SupportedPlatform.DOUYIN,
  dy: SupportedPlatform.DOUYIN,
  抖音: SupportedPlatform.DOUYIN,

  kuaishou: SupportedPlatform.KUAISHOU,
  ks: SupportedPlatform.KUAISHOU,
  快手: SupportedPlatform.KUAISHOU,

  xiaohongshu: SupportedPlatform.XIAOHONGSHU,
  xhs: SupportedPlatform.XIAOHONGSHU,
  小红书: SupportedPlatform.XIAOHONGSHU,

  bilibili: SupportedPlatform.BILIBILI,
  bili: SupportedPlatform.BILIBILI,
  b站: SupportedPlatform.BILIBILI,

  weibo: SupportedPlatform.WEIBO,
  wb: SupportedPlatform.WEIBO,
  微博: SupportedPlatform.WEIBO,
};

export function resolvePlatformAlias(raw: string): SupportedPlatform | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  if (ALIAS_TO_PLATFORM[trimmed]) {
    return ALIAS_TO_PLATFORM[trimmed];
  }
  const lower = trimmed.toLowerCase();
  if (ALIAS_TO_PLATFORM[lower]) {
    return ALIAS_TO_PLATFORM[lower];
  }
  return null;
}
