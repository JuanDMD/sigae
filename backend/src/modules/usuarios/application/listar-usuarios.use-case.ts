import { Inject, Injectable } from '@nestjs/common';
import { Usuario } from '../domain/usuario';
import { USUARIO_REPOSITORY, UsuarioRepository } from '../domain/usuario.repository';

@Injectable()
export class ListarUsuariosUseCase {
  constructor(@Inject(USUARIO_REPOSITORY) private readonly usuarios: UsuarioRepository) {}

  ejecutar(): Promise<Usuario[]> {
    return this.usuarios.listar();
  }
}
