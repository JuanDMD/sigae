import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  HttpCode,
  ParseIntPipe,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { Roles } from '../../../shared/seguridad/roles.decorator';
import { UsuarioActual } from '../../../shared/seguridad/usuario-actual.decorator';
import { UsuarioAutenticado } from '../../../shared/seguridad/usuario-autenticado';
import { ConsultarBitacoraUseCase } from '../application/consultar-bitacora.use-case';
import { ValidarAccesoUseCase } from '../application/validar-acceso.use-case';
import { ValidarAccesoDto } from './validar-acceso.dto';

@Controller('accesos')
@Roles('ADMIN', 'OPERADOR')
export class AccesosController {
  constructor(
    private readonly validarAcceso: ValidarAccesoUseCase,
    private readonly consultarBitacora: ConsultarBitacoraUseCase,
  ) {}

  /** Lo usan el escritorio (puesto de control) y el modo guarda de la app móvil. */
  @Post('validar')
  @HttpCode(200)
  validar(@Body() dto: ValidarAccesoDto, @UsuarioActual() operador: UsuarioAutenticado) {
    return this.validarAcceso.ejecutar({ ...dto, operadorId: operador.sub });
  }

  /** Bitácora de auditoría de un evento (panel web y escritorio). */
  @Get()
  bitacora(
    @Query('eventoId', ParseUUIDPipe) eventoId: string,
    @Query('limite', new DefaultValuePipe(50), ParseIntPipe) limite: number,
  ) {
    return this.consultarBitacora.ejecutar(eventoId, limite);
  }
}
