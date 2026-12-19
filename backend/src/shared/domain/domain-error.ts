export type TipoErrorDominio = 'NO_ENCONTRADO' | 'CONFLICTO' | 'NO_AUTORIZADO' | 'PROHIBIDO' | 'INVALIDO';

/**
 * Error de negocio. El dominio y los casos de uso lanzan DomainError sin conocer HTTP;
 * la capa de presentación (DomainErrorFilter) lo traduce al código de estado adecuado.
 */
export class DomainError extends Error {
  constructor(
    public readonly tipo: TipoErrorDominio,
    message: string,
  ) {
    super(message);
    this.name = 'DomainError';
  }
}
