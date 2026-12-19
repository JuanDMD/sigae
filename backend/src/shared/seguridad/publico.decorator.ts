import { SetMetadata } from '@nestjs/common';

export const PUBLICO_KEY = 'esPublico';

/** Marca una ruta como accesible sin token (ej. login, salud). */
export const Publico = () => SetMetadata(PUBLICO_KEY, true);
