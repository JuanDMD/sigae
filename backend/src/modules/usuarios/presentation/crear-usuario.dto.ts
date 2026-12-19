import { IsEmail, IsIn, IsOptional, IsString, Length, MinLength } from 'class-validator';
import { Rol, ROLES } from '../../../shared/domain/rol';

export class CrearUsuarioDto {
  @IsString()
  @Length(3, 120)
  nombre: string;

  @IsEmail({}, { message: 'El correo no es válido' })
  email: string;

  @IsOptional()
  @IsString()
  @Length(3, 30)
  documento?: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener mínimo 8 caracteres' })
  password: string;

  @IsIn(ROLES)
  rol: Rol;
}
