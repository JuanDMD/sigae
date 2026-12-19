import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { Roles } from '../../../shared/seguridad/roles.decorator';
import {
  CrearEventoUseCase,
  CrearZonaUseCase,
  ListarEventosUseCase,
  ListarZonasUseCase,
  ObtenerEventoUseCase,
} from '../application/eventos.use-cases';
import { CrearEventoDto, CrearZonaDto } from './eventos.dto';

@Controller('eventos')
export class EventosController {
  constructor(
    private readonly listarEventos: ListarEventosUseCase,
    private readonly obtenerEvento: ObtenerEventoUseCase,
    private readonly crearEvento: CrearEventoUseCase,
    private readonly listarZonas: ListarZonasUseCase,
    private readonly crearZona: CrearZonaUseCase,
  ) {}

  @Get()
  listar() {
    return this.listarEventos.ejecutar();
  }

  @Get(':id')
  obtener(@Param('id', ParseUUIDPipe) id: string) {
    return this.obtenerEvento.ejecutar(id);
  }

  @Post()
  @Roles('ADMIN')
  crear(@Body() dto: CrearEventoDto) {
    return this.crearEvento.ejecutar({
      nombre: dto.nombre.trim(),
      descripcion: dto.descripcion?.trim() || null,
      lugar: dto.lugar.trim(),
      fechaInicio: new Date(dto.fechaInicio),
      fechaFin: new Date(dto.fechaFin),
      aforo: dto.aforo,
    });
  }

  @Get(':id/zonas')
  zonas(@Param('id', ParseUUIDPipe) id: string) {
    return this.listarZonas.ejecutar(id);
  }

  @Post(':id/zonas')
  @Roles('ADMIN')
  agregarZona(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CrearZonaDto) {
    return this.crearZona.ejecutar({
      eventoId: id,
      nombre: dto.nombre.trim(),
      descripcion: dto.descripcion?.trim() || null,
      aforo: dto.aforo ?? null,
    });
  }
}
