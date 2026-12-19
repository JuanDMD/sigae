import { ArrayNotEmpty, IsArray, IsIn, IsString, IsUUID, Length } from 'class-validator';
import { TipoCredencial, TIPOS_CREDENCIAL } from '../domain/credencial';

export class EmitirCredencialDto {
  @IsUUID()
  eventoId: string;

  @IsUUID()
  usuarioId: string;

  @IsIn(TIPOS_CREDENCIAL)
  tipo: TipoCredencial;

  @IsString()
  @Length(2, 40)
  categoria: string;

  @IsArray()
  @ArrayNotEmpty({ message: 'Debe asignar al menos una zona' })
  @IsUUID('all', { each: true })
  zonaIds: string[];
}
