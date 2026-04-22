export enum ParseErrorCode {
  UNSUPPORTED_PLATFORM = 'UNSUPPORTED_PLATFORM',
  PARSE_FAILED = 'PARSE_FAILED',
  LEGAL_RESTRICTED = 'LEGAL_RESTRICTED',
  RATE_LIMITED = 'RATE_LIMITED',
}

export enum SupportedPlatform {
  DOUYIN = 'douyin',
  KUAISHOU = 'kuaishou',
  XIAOHONGSHU = 'xiaohongshu',
  BILIBILI = 'bilibili',
  WEIBO = 'weibo',
}

export enum MediaType {
  VIDEO = 'video',
  IMAGE = 'image',
  MIXED = 'mixed',
  UNKNOWN = 'unknown',
}
