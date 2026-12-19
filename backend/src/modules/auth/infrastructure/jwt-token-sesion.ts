import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuarioAutenticado } from '../../../shared/seguridad/usuario-autenticado';
import { TokenSesion } from '../domain/token-sesion.port';

/** Adaptador: emite el token de sesión como JWT firmado (HS256, vigencia 8 h). */
@Injectable()
export class JwtTokenSesion implements TokenSesion {
  constructor(private readonly jwt: JwtService) {}

  emitir(usuario: UsuarioAutenticado): Promise<string> {
    return this.jwt.signAsync({ ...usuario });
  }
}
