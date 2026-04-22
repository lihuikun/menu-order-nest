import { BadRequestException } from '@nestjs/common';
import { MediaType, SupportedPlatform } from './constants/parse-error-code';
import { MediaParserService } from './media-parser.service';

describe('MediaParserService', () => {
  const parseAuditRepository = {
    create: jest.fn((input) => input),
    save: jest.fn().mockResolvedValue(undefined),
  };

  const routerService = {
    detectPlatform: jest.fn(),
    getParser: jest.fn(),
  };

  const complianceService = {
    preCheckInput: jest.fn(() => ['INPUT_CHECKED']),
  };

  const cacheService = {
    get: jest.fn(() => null),
    set: jest.fn(),
  };

  const rateLimitService = {
    check: jest.fn(),
  };

  const circuitBreakerService = {
    canPass: jest.fn(() => true),
    recordSuccess: jest.fn(),
    recordFailure: jest.fn(),
  };

  const metricsService = {
    recordSuccess: jest.fn(),
    recordFailure: jest.fn(),
    snapshot: jest.fn(() => ({ total: 0, success: 0, failed: 0, averageLatencyMs: 0 })),
  };

  let service: MediaParserService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new MediaParserService(
      routerService as any,
      complianceService as any,
      cacheService as any,
      rateLimitService as any,
      circuitBreakerService as any,
      metricsService as any,
      parseAuditRepository as any,
    );
  });

  it('should throw when platform alias is invalid', async () => {
    await expect(
      service.parseShare({ url: 'https://v.douyin.com/abc', platform: 'unknown-platform' }, '127.0.0.1', 'jest'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should return parsed response when parser succeeds', async () => {
    routerService.getParser.mockReturnValue({
      canHandle: () => true,
      parse: jest.fn().mockResolvedValue({
        platform: SupportedPlatform.DOUYIN,
        mediaType: MediaType.VIDEO,
        mediaUrls: ['https://example.com/video.mp4'],
      }),
    });
    const result = await service.parseShare(
      { url: 'https://v.douyin.com/abc', platform: 'douyin' },
      '127.0.0.1',
      'jest',
    );
    expect(result.platform).toBe(SupportedPlatform.DOUYIN);
    expect(result.mediaUrls.length).toBeGreaterThan(0);
    expect(result.riskFlags).toContain('INPUT_CHECKED');
  });
});
