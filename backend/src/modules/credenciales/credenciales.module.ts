import { Module } from '@nestjs/common';
import { EventosModule } from '../eventos/eventos.module';
import { UsuariosModule } from '../usuarios/usuarios.module';
import {
  EmitirCredencialUseCase,
  GenerarQrUseCase,
  ListarCredencialesUseCase,
  RevocarCredencialUseCase,
} from './application/credenciales.use-cases';
import { CREDENCIAL_REPOSITORY } from './domain/credencial.repository';
import { TOKEN_QR } from './domain/token-qr.port';
import { JwtTokenQr } from './infrastructure/jwt-token-qr';
import { PgCredencialRepository } from './infrastructure/pg-credencial.repository';
import { CredencialesController } from './presentation/credenciales.controller';

@Module({
  imports: [EventosModule, UsuariosModule],
  controllers: [CredencialesController],
  providers: [
    EmitirCredencialUseCase,
    ListarCredencialesUseCase,
    RevocarCredencialUseCase,
    GenerarQrUseCase,
    { provide: CREDENCIAL_REPOSITORY, useClass: PgCredencialRepository },
    { provide: TOKEN_QR, useClass: JwtTokenQr },
  ],
  exports: [CREDENCIAL_REPOSITORY, TOKEN_QR],
})
export class CredencialesModule {}
