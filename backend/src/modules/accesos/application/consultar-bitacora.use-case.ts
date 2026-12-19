import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '../../../shared/domain/domain-error';
import { EVENTO_REPOSITORY, EventoRepository } from '../../eventos/domain/evento.repository';
import { MENSAJES_ACCESO } from '../domain/politica-acceso';
import { REGISTRO_ACCESO_REPOSITORY, RegistroAccesoRepository } from '../domain/registro-acceso.repository';

@Injectable()
export class ConsultarBitacoraUseCase {
  constructor(
    @Inject(EVENTO_REPOSITORY) private readonly eventos: EventoRepository,
    @Inject(REGISTRO_ACCESO_REPOSITORY) private readonly registros: RegistroAccesoRepository,
  ) {}

  async ejecutar(eventoId: string, limite = 50) {
    if (!(await this.eventos.buscarPorId(eventoId))) {
      throw new DomainError('NO_ENCONTRADO', 'El evento no existe');
    }
    const registros = await this.registros.listarPorEvento(eventoId, Math.min(Math.max(limite, 1), 500));
    return registros.map((r) => ({ ...r, mensaje: MENSAJES_ACCESO[r.motivo] }));
  }
}
