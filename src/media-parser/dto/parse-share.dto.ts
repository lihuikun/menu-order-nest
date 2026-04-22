import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class ParseShareDto {
  @ApiProperty({
    description: '分享链接（也可粘贴含链接的整段分享文案，会取其中第一个 http(s) 链接）',
    example: 'https://v.douyin.com/u2gp8Isnf20/',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(8000)
  url: string;

  @ApiProperty({
    description: '平台：英文代码或中文名，如 douyin / 抖音',
    example: 'douyin',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  platform: string;
}
