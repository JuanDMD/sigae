/** Token de inyección del pool de conexiones a PostgreSQL. */
export const PG_POOL = Symbol('PG_POOL');

/** Código de PostgreSQL para violación de restricción UNIQUE. */
export function esViolacionUnica(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: string }).code === '23505';
}
