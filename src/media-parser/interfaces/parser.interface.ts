import { MediaType, SupportedPlatform } from '../constants/parse-error-code';

export interface ParseContext {
  normalizedUrl: string;
  rawInput: string;
}

export interface ParserResult {
  platform: SupportedPlatform;
  mediaType: MediaType;
  mediaUrls: string[];
  coverUrl?: string;
  title?: string;
  author?: string;
}

export interface PlatformParser {
  readonly platform: SupportedPlatform;
  canHandle(url: string): boolean;
  parse(context: ParseContext): Promise<ParserResult>;
}
