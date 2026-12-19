import { Module } from '@nestjs/common';
import { CredencialesModule } from '../credenciales/credenciales.module';
import { EventosModule } from '../eventos/eventos.module';
import { ConsultarBitacoraUseCase } from './application/consultar-bitacora.use-case';
import { ValidarAccesoUseCase } from './application/validar-acceso.use-case';
import { REGISTRO_ACCESO_REPOSITORY } from './domain/registro-acceso.repository';
import { PgRegistroAccesoRepository } from './infrastructure/pg-registro-acceso.repository';
import { AccesosController } from './presentation/accesos.controller';

@Module({
  imports: [CredencialesModule, EventosModule],
  controllers: [AccesosController],
  providers: [
    ValidarAccesoUseCase,
    ConsultarBitacoraUseCase,
    { provide: REGISTRO_ACCESO_REPOSITORY, useClass: PgRegistroAccesoRepository },
  ],
})
export class AccesosModule {}
