import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    const raw = exception instanceof HttpException
      ? exception.getResponse()
      : 'An error occurred';
    const message = typeof raw === 'string' ? raw : (raw as Record<string, unknown>)?.message || raw;

    response.status(status).json({
      code: status,
      msg: message,
      data: null,
    });
  }
}
