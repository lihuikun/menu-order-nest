import { ApiProperty } from '@nestjs/swagger';
import { MediaType, SupportedPlatform } from '../constants/parse-error-code';

export class ParseMediaResponseDto {
  @ApiProperty({ enum: SupportedPlatform, description: '平台标识' })
  platform: SupportedPlatform;

  @ApiProperty({ enum: MediaType, description: '媒体类型' })
  mediaType: MediaType;

  @ApiProperty({
    type: [String],
    description: '解析得到的媒体链接列表',
    example: ['https://example.com/media.mp4'],
  })
  mediaUrls: string[];

  @ApiProperty({
    description: '封面链接',
    required: false,
    example: 'https://example.com/cover.jpg',
  })
  coverUrl?: string;

  @ApiProperty({ description: '标题', required: false })
  title?: string;

  @ApiProperty({ description: '作者', required: false })
  author?: string;

  @ApiProperty({
    description: '结果过期时间（ISO）',
    example: '2026-04-10T10:00:00.000Z',
  })
  expiresAt: string;

  @ApiProperty({
    type: [String],
    description: '风险标记列表',
    example: ['CONSENT_CONFIRMED'],
  })
  riskFlags: string[];
}
