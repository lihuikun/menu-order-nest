import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { OrderItemDto } from './order-item.dto';

export class SubmitOrderDto {
  @ApiProperty({
    type: [OrderItemDto],
    description: '已选菜品列表：每项为 dishId + quantity',
  })
  @IsArray()
  @ArrayMinSize(1, { message: '至少选择一道菜' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiProperty({
    description: '订单将发送到此邮箱；不传则使用环境变量 ORDER_NOTIFY_EMAIL',
    required: false,
    example: 'shop@example.com',
  })
  @IsOptional()
  @IsEmail()
  notifyEmail?: string;

  @ApiProperty({
    description: '顾客备注（可选）',
    required: false,
    example: '少辣，打包',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  customerRemark?: string;
}
