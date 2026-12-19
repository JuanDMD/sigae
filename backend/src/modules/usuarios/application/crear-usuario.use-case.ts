import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '../../../shared/domain/domain-error';
import { Rol } from '../../../shared/domain/rol';
import { PASSWORD_HASHER, PasswordHasher } from '../domain/password-hasher.port';
import { normalizarEmail, Usuario } from '../domain/usuario';
import { USUARIO_REPOSITORY, UsuarioRepository } from '../domain/usuario.repository';

export interface CrearUsuarioComando {
  nombre: string;
  email: string;
  documento?: string;
  password: string;
  rol: Rol;
}

@Injectable()
export class CrearUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY) private readonly usuarios: UsuarioRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasher,
  ) {}

  async ejecutar(cmd: CrearUsuarioComando): Promise<Usuario> {
    const email = normalizarEmail(cmd.email);
    if (await this.usuarios.buscarPorEmail(email)) {
      throw new DomainError('CONFLICTO', 'Ya existe un usuario con ese correo');
    }
    return this.usuarios.crear({
      nombre: cmd.nombre.trim(),
      email,
      documento: cmd.documento?.trim() || null,
      passwordHash: await this.hasher.cifrar(cmd.password),
      rol: cmd.rol,
    });
  }
}
