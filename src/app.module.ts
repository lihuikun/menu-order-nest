import { Module } from '@nestjs/common';
import { AppService } from './app.service';
import { databaseConfig } from './config/database.config';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { PvInterceptor } from './common/interceptors/pv.interceptor';
import { Pv } from './pv/entities/pv.entity';
import { MenuOrderModule } from './menu-order/menu-order.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot({
      ...databaseConfig,
    }),
    TypeOrmModule.forFeature([Pv]),
    JwtModule.register({
      global: true, //开启全局注册
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '24h' },
    }),
    AuthModule,
    UserModule,
    MenuOrderModule,
  ],
  controllers: [],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: PvInterceptor,
    },
  ],
})
export class AppModule { }
