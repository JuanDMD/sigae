import { IsBoolean } from 'class-validator';

export class CambiarEstadoDto {
  @IsBoolean({ message: 'activo debe ser true o false' })
  activo: boolean;
}
