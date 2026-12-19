import { IsDateString, IsInt, IsOptional, IsString, Length, Min } from 'class-validator';

export class CrearEventoDto {
  @IsString()
  @Length(3, 160)
  nombre: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsString()
  @Length(3, 160)
  lugar: string;

  @IsDateString({}, { message: 'fechaInicio debe ser una fecha ISO 8601' })
  fechaInicio: string;

  @IsDateString({}, { message: 'fechaFin debe ser una fecha ISO 8601' })
  fechaFin: string;

  @IsInt()
  @Min(1)
  aforo: number;
}

export class CrearZonaDto {
  @IsString()
  @Length(2, 80)
  nombre: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  aforo?: number;
}
