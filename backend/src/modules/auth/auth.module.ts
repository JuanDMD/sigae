import { Module } from '@nestjs/common';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { IniciarSesionUseCase } from './application/iniciar-sesion.use-case';
import { TOKEN_SESION } from './domain/token-sesion.port';
import { JwtTokenSesion } from './infrastructure/jwt-token-sesion';
import { AuthController } from './presentation/auth.controller';

@Module({
  imports: [UsuariosModule],
  controllers: [AuthController],
  providers: [IniciarSesionUseCase, { provide: TOKEN_SESION, useClass: JwtTokenSesion }],
})
export class AuthModule {}
