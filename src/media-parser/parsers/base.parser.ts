import axios from 'axios';
import { MediaType } from '../constants/parse-error-code';
import { ParserResult } from '../interfaces/parser.interface';

export abstract class BaseParser {
  protected async resolveFinalUrl(inputUrl: string): Promise<string> {
    try {
      const response = await axios.get(inputUrl, {
        maxRedirects: 5,
        timeout: 8000,
        validateStatus: () => true,
      });
      const finalUrl = response.request?.res?.responseUrl;
      return finalUrl || inputUrl;
    } catch {
      return inputUrl;
    }
  }

  protected extractMediaUrlsFromText(content: string): string[] {
    const regex = /(https?:\/\/[^\s"'<>\\]+?\.(mp4|m3u8|jpg|jpeg|png|webp))/gi;
    const matches = content.match(regex) ?? [];
    return [...new Set(matches)];
  }

  protected detectMediaType(urls: string[]): MediaType {
    if (urls.length === 0) {
      return MediaType.UNKNOWN;
    }
    const hasVideo = urls.some((url) => /(\.mp4|\.m3u8)/i.test(url));
    const hasImage = urls.some((url) => /(\.jpg|\.jpeg|\.png|\.webp)/i.test(url));
    if (hasVideo && hasImage) {
      return MediaType.MIXED;
    }
    if (hasVideo) {
      return MediaType.VIDEO;
    }
    if (hasImage) {
      return MediaType.IMAGE;
    }
    return MediaType.UNKNOWN;
  }

  protected toResult(partial: Omit<ParserResult, 'mediaType'> & { mediaType?: MediaType }): ParserResult {
    return {
      ...partial,
      mediaType: partial.mediaType ?? this.detectMediaType(partial.mediaUrls),
    };
  }
}
