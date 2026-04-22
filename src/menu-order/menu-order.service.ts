import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as fs from 'fs';
import * as nodemailer from 'nodemailer';
import * as path from 'path';
import { In, Repository } from 'typeorm';
import { CreateDishDto } from './dto/create-dish.dto';
import { SubmitOrderDto } from './dto/submit-order.dto';
import { Dish } from './entities/dish.entity';

@Injectable()
export class MenuOrderService {
  private readonly logger = new Logger(MenuOrderService.name);
  private readonly uploadRoot: string;
  private transporter: nodemailer.Transporter;

  constructor(
    @InjectRepository(Dish)
    private readonly dishRepository: Repository<Dish>,
    private readonly configService: ConfigService,
  ) {
    this.uploadRoot = path.join(process.cwd(), 'uploads', 'menu-order');
    if (!fs.existsSync(this.uploadRoot)) {
      fs.mkdirSync(this.uploadRoot, { recursive: true });
    }
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('EMAIL_HOST') || 'smtp.qq.com',
      port: parseInt(this.configService.get<string>('EMAIL_PORT') || '587', 10),
      secure: false,
      auth: {
        user: this.configService.get<string>('EMAIL_USER'),
        pass: this.configService.get<string>('EMAIL_PASS'),
      },
    });
  }

  async createDish(
    dto: CreateDishDto,
    file: { buffer: Buffer; originalname: string } | undefined,
    ownerUserId: number,
  ): Promise<Dish> {
    if (!file?.buffer?.length) {
      throw new BadRequestException('请上传菜品图片（字段名 image，建议使用内存上传）');
    }
    const ext = path.extname(file.originalname || '') || '.jpg';
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${ext}`;
    const absolutePath = path.join(this.uploadRoot, filename);
    fs.writeFileSync(absolutePath, file.buffer);
    const relativePath = path.join('uploads', 'menu-order', filename);
    const dish = this.dishRepository.create({
      name: dto.name,
      price: String(dto.price),
      detail: dto.detail,
      imagePath: relativePath.replace(/\\/g, '/'),
      shareToSquare: dto.shareToSquare ?? false,
      ownerUserId,
      visibleUserIds: [],
    });
    return this.dishRepository.save(dish);
  }

  async findAllDishes(): Promise<
    Array<{
      id: number;
      name: string;
      price: number;
      detail?: string;
      imageUrl: string;
      shareToSquare: boolean;
      ownerUserId?: number;
    }>
  > {
    const list = await this.dishRepository.find({ order: { id: 'DESC' } });
    return list.map((d) => ({
      id: d.id,
      name: d.name,
      price: parseFloat(d.price),
      detail: d.detail,
      imageUrl: `/menu-order/dishes/${d.id}/image`,
      shareToSquare: d.shareToSquare,
      ownerUserId: d.ownerUserId,
    }));
  }

  async findMyVisibleDishes(userId: number): Promise<
    Array<{
      id: number;
      name: string;
      price: number;
      detail?: string;
      imageUrl: string;
      shareToSquare: boolean;
    }>
  > {
    const list = await this.dishRepository.find({ order: { id: 'DESC' } });
    return list
      .filter((d) => {
        if (d.ownerUserId === userId) {
          return true;
        }
        // 预留扩展：被邀请用户可见（visibleUserIds 存放用户ID字符串）
        return (d.visibleUserIds || []).includes(String(userId));
      })
      .map((d) => ({
        id: d.id,
        name: d.name,
        price: parseFloat(d.price),
        detail: d.detail,
        imageUrl: `/menu-order/dishes/${d.id}/image`,
        shareToSquare: d.shareToSquare,
      }));
  }

  async findPlazaDishes(): Promise<
    Array<{
      id: number;
      name: string;
      price: number;
      detail?: string;
      imageUrl: string;
      shareToSquare: boolean;
    }>
  > {
    const list = await this.dishRepository.find({
      where: { shareToSquare: true },
      order: { id: 'DESC' },
    });
    return list.map((d) => ({
      id: d.id,
      name: d.name,
      price: parseFloat(d.price),
      detail: d.detail,
      imageUrl: `/menu-order/dishes/${d.id}/image`,
      shareToSquare: d.shareToSquare,
    }));
  }

  getDishImageAbsolutePath(dish: Dish): string {
    return path.join(process.cwd(), dish.imagePath.replace(/\//g, path.sep));
  }

  async getDishFileStream(dishId: number): Promise<{ stream: fs.ReadStream; mime: string }> {
    const dish = await this.dishRepository.findOne({ where: { id: dishId } });
    if (!dish) {
      throw new NotFoundException('菜品不存在');
    }
    const abs = this.getDishImageAbsolutePath(dish);
    if (!fs.existsSync(abs)) {
      throw new NotFoundException('图片文件不存在');
    }
    const mime =
      path.extname(abs).toLowerCase() === '.png'
        ? 'image/png'
        : path.extname(abs).toLowerCase() === '.webp'
          ? 'image/webp'
          : 'image/jpeg';
    return { stream: fs.createReadStream(abs), mime };
  }

  async submitOrder(dto: SubmitOrderDto): Promise<{ sent: boolean; to: string }> {
    const to =
      dto.notifyEmail ||
      this.configService.get<string>('ORDER_NOTIFY_EMAIL') ||
      this.configService.get<string>('EMAIL_USER');
    if (!to) {
      throw new BadRequestException(
        '未配置收件邮箱：请在请求体传 notifyEmail，或配置环境变量 ORDER_NOTIFY_EMAIL',
      );
    }
    const emailUser = this.configService.get<string>('EMAIL_USER');
    const emailPass = this.configService.get<string>('EMAIL_PASS');
    if (!emailUser || !emailPass) {
      throw new BadRequestException('未配置发件邮箱 EMAIL_USER / EMAIL_PASS');
    }

    const ids = [...new Set(dto.items.map((i) => i.dishId))];
    const dishes = await this.dishRepository.find({ where: { id: In(ids) } });
    if (dishes.length !== ids.length) {
      throw new BadRequestException('部分菜品 ID 不存在');
    }
    const dishMap = new Map(dishes.map((d) => [d.id, d]));

    let total = 0;
    const rows: string[] = [];
    for (const line of dto.items) {
      const d = dishMap.get(line.dishId);
      const unit = parseFloat(d.price);
      const sub = unit * line.quantity;
      total += sub;
      rows.push(
        `<tr><td>${d.name}</td><td>¥${unit.toFixed(2)}</td><td>${line.quantity}</td><td>¥${sub.toFixed(2)}</td></tr>`,
      );
    }

    const subject = `【新订单】共 ${dto.items.length} 项，合计 ¥${total.toFixed(2)}`;
    const html = `
      <div style="font-family:sans-serif;max-width:640px;">
        <h2>新订单</h2>
        <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;">
          <thead><tr><th>菜名</th><th>单价</th><th>数量</th><th>小计</th></tr></thead>
          <tbody>${rows.join('')}</tbody>
        </table>
        <p><strong>合计：¥${total.toFixed(2)}</strong></p>
        ${
          dto.customerRemark
            ? `<p>顾客备注：${dto.customerRemark.replace(/</g, '&lt;')}</p>`
            : ''
        }
        <p style="color:#666;font-size:12px;">菜品图片可在后台或接口 GET /menu-order/dishes/:id/image 查看。</p>
      </div>
    `;

    try {
      await this.transporter.sendMail({
        from: `"点餐系统" <${emailUser}>`,
        to,
        subject,
        html,
      });
      return { sent: true, to };
    } catch (e) {
      this.logger.error(`发送订单邮件失败: ${e.message}`);
      throw new BadRequestException(`邮件发送失败: ${e.message}`);
    }
  }
}
