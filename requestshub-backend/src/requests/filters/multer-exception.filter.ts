import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { MulterError } from 'multer';
import {
  FILE_SIZE_LIMIT_MESSAGE,
  INVALID_FILE_UPLOAD_MESSAGE,
} from '../upload/request-upload.config';

@Catch(MulterError)
export class MulterExceptionFilter implements ExceptionFilter {
  catch(exception: MulterError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    const message =
      exception.code === 'LIMIT_FILE_SIZE'
        ? FILE_SIZE_LIMIT_MESSAGE
        : INVALID_FILE_UPLOAD_MESSAGE;

    response.status(HttpStatus.BAD_REQUEST).json({
      statusCode: HttpStatus.BAD_REQUEST,
      error: 'Bad Request',
      message,
    });
  }
}
