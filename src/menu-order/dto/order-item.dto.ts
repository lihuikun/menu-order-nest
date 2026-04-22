import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class OrderItemDto {
  @ApiProperty({ description: '菜品 ID（来自列表接口）', example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  dishId: number;

  @ApiProperty({ description: '数量', example: 2 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number;
}
