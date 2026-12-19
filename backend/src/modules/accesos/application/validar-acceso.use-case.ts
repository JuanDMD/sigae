import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '../../../shared/domain/domain-error';
import { CREDENCIAL_REPOSITORY, CredencialRepository } from '../../credenciales/domain/credencial.repository';
import { TOKEN_QR, TokenQr } from '../../credenciales/domain/token-qr.port';
import { EVENTO_REPOSITORY, EventoRepository } from '../../eventos/domain/evento.repository';
import {
  DecisionAcceso,
  MENSAJES_ACCESO,
  MotivoAcceso,
  PoliticaAcceso,
  TipoMovimiento,
} from '../domain/politica-acceso';
import { REGISTRO_ACCESO_REPOSITORY, RegistroAccesoRepository } from '../domain/registro-acceso.repository';

export interface ValidarAccesoComando {
  token: string;
  zonaId: string;
  tipo: TipoMovimiento;
  puntoControl?: string;
  operadorId: string;
}

export interface ResultadoValidacion {
  permitido: boolean;
  motivo: MotivoAcceso;
  mensaje: string;
  tipo: TipoMovimiento;
  zona: string;
  fecha: Date;
  titular: { nombre: string; documento: string | null; tipo: string; categoria: string } | null;
}

/**
 * Caso de uso principal: el operador escanea un QR en la puerta de una zona.
 * Orquesta los puertos (token QR, credenciales, eventos, bitácora) y delega la
 * decisión a la regla de dominio PoliticaAcceso. Todo intento queda auditado.
 */
@Injectable()
export class ValidarAccesoUseCase {
  constructor(
    @Inject(TOKEN_QR) private readonly tokenQr: TokenQr,
    @Inject(CREDENCIAL_REPOSITORY) private readonly credenciales: CredencialRepository,
    @Inject(EVENTO_REPOSITORY) private readonly eventos: EventoRepository,
    @Inject(REGISTRO_ACCESO_REPOSITORY) private readonly registros: RegistroAccesoRepository,
  ) {}

  async ejecutar(cmd: ValidarAccesoComando): Promise<ResultadoValidacion> {
    const zona = await this.eventos.buscarZona(cmd.zonaId);
    if (!zona) throw new DomainError('NO_ENCONTRADO', 'La zona no existe');
    const evento = await this.eventos.buscarPorId(zona.eventoId);
    if (!evento) throw new DomainError('NO_ENCONTRADO', 'El evento no existe');

    // 1. Verificar firma y vigencia del QR
    const credencialId = await this.tokenQr.verificar(cmd.token.trim());
    const credencial = credencialId ? await this.credenciales.buscarPorId(credencialId) : null;

    // 2. Aplicar la regla de negocio
    let decision: DecisionAcceso;
    if (!credencialId) {
      decision = { permitido: false, motivo: 'QR_INVALIDO' };
    } else {
      const ultimoMovimiento = credencial
        ? await this.registros.ultimoMovimientoPermitido(credencial.id, zona.id)
        : null;
      decision = PoliticaAcceso.evaluar({
        tipo: cmd.tipo,
        credencial,
        zona,
        evento,
        ultimoMovimiento,
        ocupacionActual: zona.ocupacion,
        ahora: new Date(),
      });
    }

    // 3. Auditar (permitido o denegado)
    const registro = await this.registros.registrar({
      eventoId: zona.eventoId,
      zonaId: zona.id,
      credencialId: credencial?.id ?? null,
      operadorId: cmd.operadorId,
      tipo: cmd.tipo,
      resultado: decision.permitido ? 'PERMITIDO' : 'DENEGADO',
      motivo: decision.motivo,
      puntoControl: cmd.puntoControl?.trim() || null,
    });

    const vista = credencial ? await this.credenciales.obtenerVista(credencial.id) : null;
    return {
      permitido: decision.permitido,
      motivo: decision.motivo,
      mensaje: MENSAJES_ACCESO[decision.motivo],
      tipo: cmd.tipo,
      zona: zona.nombre,
      fecha: registro.fecha,
      titular: vista
        ? {
            nombre: vista.titular.nombre,
            documento: vista.titular.documento,
            tipo: vista.tipo,
            categoria: vista.categoria,
          }
        : null,
    };
  }
}
