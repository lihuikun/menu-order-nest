import {
  Body,
  Controller,
  Get,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { CreateEmailUserDto } from './dto/create-email-user.dto';
import { CreateGithubLoginDto } from './dto/github-login.dto';
import { CreateWechatLoginDto } from './dto/create-wechat-login.dto';
import { EmailLoginDto } from './dto/email-login.dto';
import { UserService } from './user.service';

@ApiTags('user-auth')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('email/register')
  @ApiOperation({ summary: '邮箱注册' })
  @ApiBody({ type: CreateEmailUserDto })
  async emailRegister(@Body() dto: CreateEmailUserDto) {
    return this.userService.emailRegister(dto);
  }

  @Post('email/login')
  @ApiOperation({ summary: '邮箱登录' })
  @ApiBody({ type: EmailLoginDto })
  async emailLogin(@Body() dto: EmailLoginDto) {
    return this.userService.emailLogin(dto.email, dto.password);
  }

  @Post('wechat/login/mini')
  @ApiOperation({ summary: '微信小程序登录' })
  @ApiBody({ type: CreateWechatLoginDto })
  async wechatMiniLogin(@Body() dto: CreateWechatLoginDto) {
    return this.userService.wechatLogin(
      dto.code,
      'mini',
      dto.nickname,
      dto.avatarUrl,
    );
  }

  @Post('wechat/login/official')
  @ApiOperation({ summary: '微信公众号登录' })
  @ApiBody({ type: CreateWechatLoginDto })
  async wechatOfficialLogin(@Body() dto: CreateWechatLoginDto) {
    return this.userService.wechatLogin(
      dto.code,
      'official',
      dto.nickname,
      dto.avatarUrl,
    );
  }

  @Get('wechat/check-registration')
  @ApiOperation({ summary: '检查微信用户是否已注册' })
  @ApiQuery({ name: 'code', required: true })
  async checkWechatRegistration(@Query('code') code: string) {
    return this.userService.checkUserRegistration(code);
  }

  @Post('github/login')
  @ApiOperation({ summary: 'GitHub 登录' })
  @ApiBody({ type: CreateGithubLoginDto })
  async githubLogin(@Body() dto: CreateGithubLoginDto) {
    return this.userService.githubLogin(dto);
  }
}

