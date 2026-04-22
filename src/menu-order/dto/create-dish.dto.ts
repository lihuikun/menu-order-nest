import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateDishDto {
  @ApiProperty({ description: '菜名', example: '宫保鸡丁' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  name: string;

  @ApiProperty({ description: '价格（元）', example: 38.0 })
  @Transform(({ value }) => (value === '' || value === undefined ? undefined : Number(value)))
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({
    description: '详情介绍',
    required: false,
    example: '花生、鸡丁、微辣',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  detail?: string;

  @ApiProperty({
    description: '是否分享到菜品广场，默认 false（不分享）',
    required: false,
    example: false,
  })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true' || value === '1' || value === 1)
  @IsBoolean()
  shareToSquare?: boolean;
}
