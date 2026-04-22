import { Injectable } from '@nestjs/common';
import { ParseShareDto } from '../media-parser/dto/parse-share.dto';
import { ParseMediaResponseDto } from '../media-parser/dto/parse-media-response.dto';
import { MediaParserService } from '../media-parser/media-parser.service';
import { MetricSnapshot } from '../media-parser/stability/metrics.service';

@Injectable()
export class ShareParseService {
  constructor(private readonly mediaParserService: MediaParserService) {}

  parse(dto: ParseShareDto, clientIp: string, userAgent: string): Promise<ParseMediaResponseDto> {
    return this.mediaParserService.parseShare(dto, clientIp, userAgent);
  }

  getMetrics(): MetricSnapshot {
    return this.mediaParserService.getMetrics();
  }
}
