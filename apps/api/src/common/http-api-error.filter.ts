import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ErrorBody {
  code: string;
  message: string;
  details?: unknown;
}

@Catch()
export class HttpApiErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpApiErrorFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let body: ErrorBody = {
      code: 'internal_error',
      message: 'An unexpected error occurred',
    };

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const raw = exception.getResponse();
      if (typeof raw === 'string') {
        body = { code: this.deriveCode(status), message: raw };
      } else if (raw && typeof raw === 'object') {
        const obj = raw as Record<string, unknown>;
        body = {
          code:
            typeof obj.code === 'string' ? obj.code : this.deriveCode(status),
          message:
            typeof obj.message === 'string' ? obj.message : exception.message,
          ...(obj.details !== undefined ? { details: obj.details } : {}),
        };
      }
    } else if (exception instanceof Error) {
      // Не раскрываем внутренние сообщения наружу (TЗ §11)
      this.logger.error(
        `${request.method} ${request.url}: ${exception.message}`,
        exception.stack,
      );
    }

    response.status(status).json(body);
  }

  private deriveCode(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'bad_request';
      case HttpStatus.UNAUTHORIZED:
        return 'unauthorized';
      case HttpStatus.FORBIDDEN:
        return 'forbidden';
      case HttpStatus.NOT_FOUND:
        return 'not_found';
      case HttpStatus.CONFLICT:
        return 'conflict';
      case HttpStatus.SERVICE_UNAVAILABLE:
        return 'service_unavailable';
      default:
        return 'internal_error';
    }
  }
}
