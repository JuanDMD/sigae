import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '../../../shared/domain/domain-error';
import { Usuario, validarCambioDeEstado } from '../domain/usuario';
import { USUARIO_REPOSITORY, UsuarioRepository } from '../domain/usuario.repository';

export interface CambiarEstadoUsuarioComando {
  usuarioId: string;
  activo: boolean;
  /** Administrador que realiza el cambio (viene del token de sesión). */
  solicitanteId: string;
}

/**
 * Activa o desactiva una cuenta. Un usuario desactivado no puede iniciar sesión
 * (lo verifica IniciarSesionUseCase), pero conserva su historial de accesos.
 */
@Injectable()
export class CambiarEstadoUsuarioUseCase {
  constructor(@Inject(USUARIO_REPOSITORY) private readonly usuarios: UsuarioRepository) {}

  async ejecutar(cmd: CambiarEstadoUsuarioComando): Promise<Usuario> {
    const usuario = await this.usuarios.buscarPorId(cmd.usuarioId);
    if (!usuario) throw new DomainError('NO_ENCONTRADO', 'El usuario no existe');

    const rechazo = validarCambioDeEstado(cmd.solicitanteId, usuario.id, cmd.activo);
    if (rechazo) throw new DomainError('INVALIDO', rechazo);

    // Idempotente: si ya está en ese estado no se escribe nada.
    if (usuario.activo === cmd.activo) return usuario;

    const actualizado = await this.usuarios.cambiarEstado(usuario.id, cmd.activo);
    if (!actualizado) throw new DomainError('NO_ENCONTRADO', 'El usuario no existe');
    return actualizado;
  }
}
