import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  DomainConflictError,
  DomainError,
  DomainValidationError,
  EntityNotFoundError,
} from '../../entities/errors';

@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: DomainError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    const { status, error } = this.mapError(exception);
    response.status(status).json({
      statusCode: status,
      error,
      message: exception.message,
    });
  }

  private mapError(exception: DomainError): { status: number; error: string } {
    if (exception instanceof DomainValidationError) {
      return { status: HttpStatus.BAD_REQUEST, error: 'Bad Request' };
    }
    if (exception instanceof EntityNotFoundError) {
      return { status: HttpStatus.NOT_FOUND, error: 'Not Found' };
    }
    if (exception instanceof DomainConflictError) {
      return { status: HttpStatus.CONFLICT, error: 'Conflict' };
    }
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
    };
  }
}
