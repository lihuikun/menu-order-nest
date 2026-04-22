import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { SupportedPlatform } from '../constants/parse-error-code';
import { ParseContext, ParserResult, PlatformParser } from '../interfaces/parser.interface';
import { BaseParser } from './base.parser';

@Injectable()
export class XiaohongshuParser extends BaseParser implements PlatformParser {
  readonly platform = SupportedPlatform.XIAOHONGSHU;

  canHandle(url: string): boolean {
    return /xiaohongshu\.com|xhslink\.com/i.test(url);
  }

  async parse(context: ParseContext): Promise<ParserResult> {
    const finalUrl = await this.resolveFinalUrl(context.normalizedUrl);
    const html = await this.fetchPage(finalUrl);
    const mediaUrls = this.extractMediaUrlsFromText(`${context.rawInput}\n${html}`);
    return this.toResult({
      platform: this.platform,
      mediaUrls,
      title: 'Xiaohongshu media',
    });
  }

  private async fetchPage(url: string): Promise<string> {
    try {
      const response = await axios.get(url, { timeout: 8000, validateStatus: () => true });
      return typeof response.data === 'string' ? response.data : JSON.stringify(response.data);
    } catch {
      return '';
    }
  }
}
