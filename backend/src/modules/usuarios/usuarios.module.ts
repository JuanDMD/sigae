import { Module } from '@nestjs/common';
import { CambiarEstadoUsuarioUseCase } from './application/cambiar-estado-usuario.use-case';
import { CrearUsuarioUseCase } from './application/crear-usuario.use-case';
import { ListarUsuariosUseCase } from './application/listar-usuarios.use-case';
import { PASSWORD_HASHER } from './domain/password-hasher.port';
import { USUARIO_REPOSITORY } from './domain/usuario.repository';
import { BcryptPasswordHasher } from './infrastructure/bcrypt-password-hasher';
import { PgUsuarioRepository } from './infrastructure/pg-usuario.repository';
import { UsuariosController } from './presentation/usuarios.controller';

@Module({
  controllers: [UsuariosController],
  providers: [
    CrearUsuarioUseCase,
    ListarUsuariosUseCase,
    CambiarEstadoUsuarioUseCase,
    // Inversión de dependencias: el puerto (Symbol) se enlaza a su adaptador concreto.
    { provide: USUARIO_REPOSITORY, useClass: PgUsuarioRepository },
    { provide: PASSWORD_HASHER, useClass: BcryptPasswordHasher },
  ],
  exports: [USUARIO_REPOSITORY, PASSWORD_HASHER],
})
export class UsuariosModule {}
