import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CreateDishDto } from './dto/create-dish.dto';
import { SubmitOrderDto } from './dto/submit-order.dto';
import { MenuOrderService } from './menu-order.service';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUserId } from '../common/decorators/require-role.decorator';

@ApiTags('menu-order')
@Controller('menu-order')
export class MenuOrderController {
  constructor(private readonly menuOrderService: MenuOrderService) {}

  @Post('dishes')
  @ApiOperation({ summary: '新增菜品（multipart：image + name + price + detail + shareToSquare）' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['image', 'name', 'price'],
      properties: {
        image: { type: 'string', format: 'binary', description: '菜品图片' },
        name: { type: 'string', example: '宫保鸡丁' },
        price: { type: 'number', example: 38 },
        detail: { type: 'string', example: '微辣' },
        shareToSquare: { type: 'boolean', example: false, description: '是否分享到菜品广场，默认 false' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('image', {
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  @ApiBearerAuth('bearer')
  @UseGuards(AuthGuard)
  async createDish(
    @UploadedFile() file: { buffer: Buffer; originalname: string },
    @Body() dto: CreateDishDto,
    @CurrentUserId() userId: number,
  ) {
    return this.menuOrderService.createDish(dto, file, userId);
  }

  @Get('dishes')
  @ApiOperation({ summary: '我的菜单（接入登录用户）' })
  @ApiBearerAuth('bearer')
  @UseGuards(AuthGuard)
  async listMyDishes(@CurrentUserId() userId: number) {
    return this.menuOrderService.findMyVisibleDishes(userId);
  }

  @Get('plaza')
  @ApiOperation({ summary: '菜品广场列表（仅展示已分享）' })
  async plazaDishes() {
    return this.menuOrderService.findPlazaDishes();
  }

  @Get('dishes/:id/image')
  @ApiOperation({ summary: '获取菜品图片' })
  async dishImage(@Param('id', ParseIntPipe) id: number): Promise<StreamableFile> {
    const { stream, mime } = await this.menuOrderService.getDishFileStream(id);
    return new StreamableFile(stream, { type: mime });
  }

  @Post('submit')
  @ApiOperation({
    summary: '提交订单（items 为 dishId + quantity 列表），并发送邮件',
  })
  async submit(@Body() dto: SubmitOrderDto) {
    return this.menuOrderService.submitOrder(dto);
  }
}
