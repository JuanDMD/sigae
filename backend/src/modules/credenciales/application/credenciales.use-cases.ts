import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '../../../shared/domain/domain-error';
import { UsuarioAutenticado } from '../../../shared/seguridad/usuario-autenticado';
import { EVENTO_REPOSITORY, EventoRepository } from '../../eventos/domain/evento.repository';
import { USUARIO_REPOSITORY, UsuarioRepository } from '../../usuarios/domain/usuario.repository';
import { CredencialVista, NuevaCredencial } from '../domain/credencial';
import { CREDENCIAL_REPOSITORY, CredencialRepository } from '../domain/credencial.repository';
import { QrFirmado, TOKEN_QR, TokenQr } from '../domain/token-qr.port';

@Injectable()
export class EmitirCredencialUseCase {
  constructor(
    @Inject(CREDENCIAL_REPOSITORY) private readonly credenciales: CredencialRepository,
    @Inject(EVENTO_REPOSITORY) private readonly eventos: EventoRepository,
    @Inject(USUARIO_REPOSITORY) private readonly usuarios: UsuarioRepository,
  ) {}

  async ejecutar(datos: NuevaCredencial): Promise<CredencialVista> {
    if (!(await this.eventos.buscarPorId(datos.eventoId))) {
      throw new DomainError('NO_ENCONTRADO', 'El evento no existe');
    }
    if (!(await this.usuarios.buscarPorId(datos.usuarioId))) {
      throw new DomainError('NO_ENCONTRADO', 'El usuario no existe');
    }
    const zonasEvento = new Set((await this.eventos.listarZonas(datos.eventoId)).map((z) => z.id));
    const zonaIds = [...new Set(datos.zonaIds)];
    if (zonaIds.length === 0 || zonaIds.some((id) => !zonasEvento.has(id))) {
      throw new DomainError('INVALIDO', 'Todas las zonas deben pertenecer al evento');
    }

    const credencial = await this.credenciales.crear({ ...datos, zonaIds });
    return (await this.credenciales.obtenerVista(credencial.id))!;
  }
}

@Injectable()
export class ListarCredencialesUseCase {
  constructor(@Inject(CREDENCIAL_REPOSITORY) private readonly credenciales: CredencialRepository) {}

  delUsuario(usuarioId: string): Promise<CredencialVista[]> {
    return this.credenciales.listarPorUsuario(usuarioId);
  }

  delEvento(eventoId: string): Promise<CredencialVista[]> {
    return this.credenciales.listarPorEvento(eventoId);
  }
}

@Injectable()
export class RevocarCredencialUseCase {
  constructor(@Inject(CREDENCIAL_REPOSITORY) private readonly credenciales: CredencialRepository) {}

  async ejecutar(id: string): Promise<CredencialVista> {
    if (!(await this.credenciales.buscarPorId(id))) {
      throw new DomainError('NO_ENCONTRADO', 'La credencial no existe');
    }
    await this.credenciales.cambiarEstado(id, 'REVOCADA');
    return (await this.credenciales.obtenerVista(id))!;
  }
}

/** Genera el QR dinámico que muestra la app móvil. Solo el titular (o un ADMIN) puede pedirlo. */
@Injectable()
export class GenerarQrUseCase {
  constructor(
    @Inject(CREDENCIAL_REPOSITORY) private readonly credenciales: CredencialRepository,
    @Inject(TOKEN_QR) private readonly tokenQr: TokenQr,
  ) {}

  async ejecutar(credencialId: string, solicitante: UsuarioAutenticado): Promise<QrFirmado> {
    const credencial = await this.credenciales.buscarPorId(credencialId);
    if (!credencial) throw new DomainError('NO_ENCONTRADO', 'La credencial no existe');
    if (credencial.usuarioId !== solicitante.sub && solicitante.rol !== 'ADMIN') {
      throw new DomainError('PROHIBIDO', 'La credencial pertenece a otro usuario');
    }
    if (credencial.estado !== 'ACTIVA') {
      throw new DomainError('INVALIDO', 'La credencial está revocada');
    }
    return this.tokenQr.firmar(credencial.id);
  }
}
