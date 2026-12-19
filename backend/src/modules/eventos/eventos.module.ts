import { Module } from '@nestjs/common';
import {
  CrearEventoUseCase,
  CrearZonaUseCase,
  ListarEventosUseCase,
  ListarZonasUseCase,
  ObtenerEventoUseCase,
} from './application/eventos.use-cases';
import { EVENTO_REPOSITORY } from './domain/evento.repository';
import { PgEventoRepository } from './infrastructure/pg-evento.repository';
import { EventosController } from './presentation/eventos.controller';

@Module({
  controllers: [EventosController],
  providers: [
    ListarEventosUseCase,
    ObtenerEventoUseCase,
    CrearEventoUseCase,
    ListarZonasUseCase,
    CrearZonaUseCase,
    { provide: EVENTO_REPOSITORY, useClass: PgEventoRepository },
  ],
  exports: [EVENTO_REPOSITORY],
})
export class EventosModule {}
