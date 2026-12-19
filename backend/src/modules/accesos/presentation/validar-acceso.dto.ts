import { IsIn, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { TipoMovimiento, TIPOS_MOVIMIENTO } from '../domain/politica-acceso';

export class ValidarAccesoDto {
  /** Contenido leído del código QR. */
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  token: string;

  @IsUUID()
  zonaId: string;

  @IsIn(TIPOS_MOVIMIENTO)
  tipo: TipoMovimiento;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  puntoControl?: string;
}
