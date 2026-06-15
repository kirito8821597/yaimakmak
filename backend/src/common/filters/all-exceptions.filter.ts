import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common'
import { Request, Response } from 'express'

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()

    let status = HttpStatus.INTERNAL_SERVER_ERROR
    let message = exception.message || 'Internal server error'

    if (exception instanceof BadRequestException || exception.name === 'BadRequestException') {
      status = HttpStatus.BAD_REQUEST
      const exceptionResponse = exception.getResponse()
      if (typeof exceptionResponse === 'object' && exceptionResponse['message']) {
        message = exceptionResponse['message']
      }
    } else if (exception.getStatus) {
      status = exception.getStatus()
    } else if (exception.code === 'P2025') {
      status = HttpStatus.NOT_FOUND
      message = 'Record not found'
    } else if (exception.code === 'P2002') {
      status = HttpStatus.CONFLICT
      message = 'Duplicate entry error'
    } else if (exception.code === 'P2003') {
      status = HttpStatus.CONFLICT
      message = 'Foreign key constraint failed'
    }

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
    })
  }
}