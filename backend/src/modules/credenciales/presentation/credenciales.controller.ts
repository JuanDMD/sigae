import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { Roles } from '../../../shared/seguridad/roles.decorator';
import { UsuarioActual } from '../../../shared/seguridad/usuario-actual.decorator';
import { UsuarioAutenticado } from '../../../shared/seguridad/usuario-autenticado';
import {
  EmitirCredencialUseCase,
  GenerarQrUseCase,
  ListarCredencialesUseCase,
  RevocarCredencialUseCase,
} from '../application/credenciales.use-cases';
import { EmitirCredencialDto } from './emitir-credencial.dto';

@Controller('credenciales')
export class CredencialesController {
  constructor(
    private readonly emitir: EmitirCredencialUseCase,
    private readonly listar: ListarCredencialesUseCase,
    private readonly revocar: RevocarCredencialUseCase,
    private readonly generarQr: GenerarQrUseCase,
  ) {}

  /** Credenciales del usuario autenticado (app móvil). */
  @Get('mias')
  mias(@UsuarioActual() usuario: UsuarioAutenticado) {
    return this.listar.delUsuario(usuario.sub);
  }

  /** Credenciales emitidas para un evento (panel web). */
  @Get()
  @Roles('ADMIN')
  porEvento(@Query('eventoId', ParseUUIDPipe) eventoId: string) {
    return this.listar.delEvento(eventoId);
  }

  @Post()
  @Roles('ADMIN')
  crear(@Body() dto: EmitirCredencialDto) {
    return this.emitir.ejecutar({ ...dto, categoria: dto.categoria.trim() });
  }

  @Patch(':id/revocar')
  @Roles('ADMIN')
  revocarCredencial(@Param('id', ParseUUIDPipe) id: string) {
    return this.revocar.ejecutar(id);
  }

  /** QR dinámico de corta vigencia para mostrar en la puerta. */
  @Get(':id/qr')
  qr(@Param('id', ParseUUIDPipe) id: string, @UsuarioActual() usuario: UsuarioAutenticado) {
    return this.generarQr.ejecutar(id, usuario);
  }
}
