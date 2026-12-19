import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '../../../shared/domain/domain-error';
import { Evento, NuevaZona, NuevoEvento, Zona } from '../domain/evento';
import { EVENTO_REPOSITORY, EventoRepository } from '../domain/evento.repository';

@Injectable()
export class ListarEventosUseCase {
  constructor(@Inject(EVENTO_REPOSITORY) private readonly eventos: EventoRepository) {}

  ejecutar(): Promise<Evento[]> {
    return this.eventos.listar();
  }
}

@Injectable()
export class ObtenerEventoUseCase {
  constructor(@Inject(EVENTO_REPOSITORY) private readonly eventos: EventoRepository) {}

  async ejecutar(id: string): Promise<Evento & { zonas: Zona[] }> {
    const evento = await this.eventos.buscarPorId(id);
    if (!evento) throw new DomainError('NO_ENCONTRADO', 'El evento no existe');
    return { ...evento, zonas: await this.eventos.listarZonas(id) };
  }
}

@Injectable()
export class CrearEventoUseCase {
  constructor(@Inject(EVENTO_REPOSITORY) private readonly eventos: EventoRepository) {}

  ejecutar(datos: NuevoEvento): Promise<Evento> {
    if (datos.fechaFin <= datos.fechaInicio) {
      throw new DomainError('INVALIDO', 'La fecha de fin debe ser posterior a la de inicio');
    }
    return this.eventos.crear(datos);
  }
}

@Injectable()
export class ListarZonasUseCase {
  constructor(@Inject(EVENTO_REPOSITORY) private readonly eventos: EventoRepository) {}

  async ejecutar(eventoId: string): Promise<Zona[]> {
    if (!(await this.eventos.buscarPorId(eventoId))) {
      throw new DomainError('NO_ENCONTRADO', 'El evento no existe');
    }
    return this.eventos.listarZonas(eventoId);
  }
}

@Injectable()
export class CrearZonaUseCase {
  constructor(@Inject(EVENTO_REPOSITORY) private readonly eventos: EventoRepository) {}

  async ejecutar(datos: NuevaZona): Promise<Zona> {
    const evento = await this.eventos.buscarPorId(datos.eventoId);
    if (!evento) throw new DomainError('NO_ENCONTRADO', 'El evento no existe');
    if (datos.aforo !== null && datos.aforo > evento.aforo) {
      throw new DomainError('INVALIDO', 'El aforo de la zona no puede superar el aforo del evento');
    }
    return this.eventos.crearZona(datos);
  }
}
