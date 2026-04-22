import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { MediaType, SupportedPlatform } from '../constants/parse-error-code';
import { ParseContext, ParserResult, PlatformParser } from '../interfaces/parser.interface';
import { BaseParser } from './base.parser';

@Injectable()
export class DouyinParser extends BaseParser implements PlatformParser {
  readonly platform = SupportedPlatform.DOUYIN;
  private readonly logger = new Logger(DouyinParser.name);

  private static readonly MOBILE_UA =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1';

  canHandle(url: string): boolean {
    return /douyin\.com|iesdouyin\.com/i.test(url);
  }

  async parse(context: ParseContext): Promise<ParserResult> {
    const videoId = await this.extractVideoId(context.normalizedUrl);
    if (!videoId) {
      this.logger.warn(`Failed to extract video ID from: ${context.normalizedUrl}`);
      return this.toResult({ platform: this.platform, mediaUrls: [] });
    }

    const itemData = await this.fetchItemData(videoId);
    if (!itemData) {
      this.logger.warn(`Failed to fetch item data for video ID: ${videoId}`);
      return this.toResult({ platform: this.platform, mediaUrls: [] });
    }

    return this.buildResult(itemData);
  }

  private async extractVideoId(url: string): Promise<string | null> {
    const directMatch = url.match(/\/(?:video|note)\/(\d+)/);
    if (directMatch) {
      return directMatch[1];
    }

    try {
      const resp = await axios.get(url, {
        maxRedirects: 0,
        timeout: 8000,
        validateStatus: () => true,
        headers: { 'User-Agent': DouyinParser.MOBILE_UA },
      });
      const location = resp.headers['location'] || '';
      const idMatch = location.match(/\/(?:video|note)\/(\d+)/);
      if (idMatch) {
        return idMatch[1];
      }

      const finalResp = await axios.get(url, {
        maxRedirects: 10,
        timeout: 8000,
        validateStatus: () => true,
        headers: { 'User-Agent': DouyinParser.MOBILE_UA },
      });
      const finalUrl = finalResp.request?.res?.responseUrl || finalResp.request?._redirectable?._currentUrl || '';
      const finalMatch = finalUrl.match(/\/(?:video|note)\/(\d+)/);
      return finalMatch ? finalMatch[1] : null;
    } catch {
      return null;
    }
  }

  private async fetchItemData(videoId: string): Promise<any | null> {
    try {
      const resp = await axios.get(`https://www.iesdouyin.com/share/video/${videoId}/`, {
        timeout: 10000,
        validateStatus: () => true,
        headers: { 'User-Agent': DouyinParser.MOBILE_UA },
      });
      const html = typeof resp.data === 'string' ? resp.data : '';
      const routerMatch = html.match(/_ROUTER_DATA\s*=\s*(\{[\s\S]*?\})\s*<\/script>/);
      if (!routerMatch) {
        return null;
      }

      const routerData = JSON.parse(routerMatch[1]);
      const pageData = routerData?.loaderData?.['video_(id)/page'];
      return pageData?.videoInfoRes?.item_list?.[0] ?? null;
    } catch (e) {
      this.logger.error(`fetchItemData error for ${videoId}: ${e}`);
      return null;
    }
  }

  private buildResult(item: any): ParserResult {
    const title = item.desc || '';
    const author = item.author?.nickname || '';
    const coverUrl = item.video?.cover?.url_list?.[0] || item.video?.origin_cover?.url_list?.[0] || '';
    const mediaUrls: string[] = [];
    let mediaType: MediaType = MediaType.UNKNOWN;

    if (item.images?.length) {
      mediaType = MediaType.IMAGE;
      for (const img of item.images) {
        const imgUrl = img.url_list?.[0];
        if (imgUrl) {
          mediaUrls.push(imgUrl);
        }
      }
    } else if (item.video?.play_addr?.url_list?.length) {
      mediaType = MediaType.VIDEO;
      const wmUrl: string = item.video.play_addr.url_list[0];
      const noWmUrl = wmUrl.replace('/playwm/', '/play/');
      mediaUrls.push(noWmUrl);
    }

    return this.toResult({ platform: this.platform, mediaUrls, coverUrl, title, author, mediaType });
  }
}
