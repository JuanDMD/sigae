export const ROLES = ['ADMIN', 'OPERADOR', 'ASISTENTE'] as const;

/**
 * ADMIN: gestiona eventos, zonas, usuarios y credenciales (panel web).
 * OPERADOR: valida accesos en las puertas (escritorio / modo guarda móvil).
 * ASISTENTE: porta una boleta o carnet digital (app móvil).
 */
export type Rol = (typeof ROLES)[number];
