/**
 * Puerto del QR dinámico. Cada QR es un token firmado que identifica la credencial
 * y vence en pocos segundos: una captura de pantalla deja de servir rápidamente.
 */
export const TOKEN_QR = Symbol('TOKEN_QR');

export interface QrFirmado {
  token: string;
  expiraEn: Date;
  vigenciaSegundos: number;
}

export interface TokenQr {
  firmar(credencialId: string): Promise<QrFirmado>;
  /** Devuelve el id de la credencial, o null si el token es falso o está vencido. */
  verificar(token: string): Promise<string | null>;
}
