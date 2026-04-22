import { Body, Controller, Get, Headers, Ip, Post } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ParseShareDto } from '../media-parser/dto/parse-share.dto';
import { ParseMediaResponseDto } from '../media-parser/dto/parse-media-response.dto';
import { MetricSnapshot } from '../media-parser/stability/metrics.service';
import { ShareParseService } from './share-parse.service';

@ApiTags('parse')
@Controller('parse')
export class ShareParseController {
  constructor(private readonly shareParseService: ShareParseService) {}

  @Post()
  @ApiOperation({ summary: '分享链接解析（url + platform）' })
  @ApiBody({ type: ParseShareDto })
  @ApiOkResponse({ description: '解析成功', type: ParseMediaResponseDto })
  async parse(
    @Body() dto: ParseShareDto,
    @Ip() clientIp: string,
    @Headers('user-agent') userAgent?: string,
  ): Promise<ParseMediaResponseDto> {
    return this.shareParseService.parse(dto, clientIp, userAgent ?? '');
  }

  @Get('metrics')
  @ApiOperation({ summary: '解析服务基础指标' })
  async metrics(): Promise<MetricSnapshot> {
    return this.shareParseService.getMetrics();
  }

  @Get('health')
  @ApiOperation({ summary: '服务可用性' })
  health(): { ok: boolean } {
    return { ok: true };
  }
}
