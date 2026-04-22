import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Dish } from './entities/dish.entity';
import { MenuOrderController } from './menu-order.controller';
import { MenuOrderService } from './menu-order.service';

@Module({
  imports: [TypeOrmModule.forFeature([Dish])],
  controllers: [MenuOrderController],
  providers: [MenuOrderService],
  exports: [MenuOrderService],
})
export class MenuOrderModule {}
