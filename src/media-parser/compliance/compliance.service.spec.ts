import { BadRequestException } from '@nestjs/common';
import { ComplianceService } from './compliance.service';

describe('ComplianceService', () => {
  let service: ComplianceService;

  beforeEach(() => {
    service = new ComplianceService();
  });

  it('should throw when blocked keyword present', () => {
    expect(() => {
      service.preCheckInput('赌博内容 https://v.douyin.com/abc');
    }).toThrow(BadRequestException);
  });

  it('should return risk flags when request is valid', () => {
    const result = service.preCheckInput('https://v.douyin.com/abc');
    expect(result).toContain('INPUT_CHECKED');
  });
});
