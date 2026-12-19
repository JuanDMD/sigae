import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import { DomainError, TipoErrorDominio } from '../domain/domain-error';

const ESTADOS: Record<TipoErrorDominio, HttpStatus> = {
  NO_ENCONTRADO: HttpStatus.NOT_FOUND,
  CONFLICTO: HttpStatus.CONFLICT,
  NO_AUTORIZADO: HttpStatus.UNAUTHORIZED,
  PROHIBIDO: HttpStatus.FORBIDDEN,
  INVALIDO: HttpStatus.BAD_REQUEST,
};

/** Traduce los errores de dominio a respuestas HTTP. */
@Catch(DomainError)
export class DomainErrorFilter implements ExceptionFilter {
  catch(error: DomainError, host: ArgumentsHost): void {
    const status = ESTADOS[error.tipo];
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(status)
      .json({ statusCode: status, error: error.tipo, message: error.message });
  }
}
