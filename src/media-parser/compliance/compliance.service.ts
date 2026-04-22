import { BadRequestException, Injectable } from '@nestjs/common';
import { ParseErrorCode } from '../constants/parse-error-code';

@Injectable()
export class ComplianceService {
  private readonly blockedKeywords = ['porn', '赌博', '违法'];

  /** 风控：关键词；返回可写入审计的标记 */
  preCheckInput(text: string): string[] {
    const lowerInput = text.toLowerCase();
    const hit = this.blockedKeywords.find((keyword) => lowerInput.includes(keyword.toLowerCase()));
    if (hit) {
      throw new BadRequestException({
        code: ParseErrorCode.LEGAL_RESTRICTED,
        message: `输入命中风控规则: ${hit}`,
      });
    }
    return ['INPUT_CHECKED'];
  }
}
