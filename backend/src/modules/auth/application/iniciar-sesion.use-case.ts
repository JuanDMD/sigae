import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '../../../shared/domain/domain-error';
import { UsuarioAutenticado } from '../../../shared/seguridad/usuario-autenticado';
import { PASSWORD_HASHER, PasswordHasher } from '../../usuarios/domain/password-hasher.port';
import { normalizarEmail } from '../../usuarios/domain/usuario';
import { USUARIO_REPOSITORY, UsuarioRepository } from '../../usuarios/domain/usuario.repository';
import { TOKEN_SESION, TokenSesion } from '../domain/token-sesion.port';

export interface ResultadoSesion {
  accessToken: string;
  usuario: { id: string; nombre: string; email: string; rol: UsuarioAutenticado['rol'] };
}

@Injectable()
export class IniciarSesionUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY) private readonly usuarios: UsuarioRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasher,
    @Inject(TOKEN_SESION) private readonly tokens: TokenSesion,
  ) {}

  async ejecutar(email: string, password: string): Promise<ResultadoSesion> {
    const usuario = await this.usuarios.buscarPorEmail(normalizarEmail(email));
    const valido =
      usuario !== null && usuario.activo && (await this.hasher.comparar(password, usuario.passwordHash));
    if (!usuario || !valido) {
      // Mismo mensaje para correo o clave incorrectos: no se revela qué cuentas existen.
      throw new DomainError('NO_AUTORIZADO', 'Correo o contraseña incorrectos');
    }

    const accessToken = await this.tokens.emitir({
      sub: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
    });
    return {
      accessToken,
      usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
    };
  }
}
