import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { Roles } from '../../../shared/seguridad/roles.decorator';
import { UsuarioActual } from '../../../shared/seguridad/usuario-actual.decorator';
import { UsuarioAutenticado } from '../../../shared/seguridad/usuario-autenticado';
import { CambiarEstadoUsuarioUseCase } from '../application/cambiar-estado-usuario.use-case';
import { CrearUsuarioUseCase } from '../application/crear-usuario.use-case';
import { ListarUsuariosUseCase } from '../application/listar-usuarios.use-case';
import { CambiarEstadoDto } from './cambiar-estado.dto';
import { CrearUsuarioDto } from './crear-usuario.dto';

@Controller('usuarios')
@Roles('ADMIN')
export class UsuariosController {
  constructor(
    private readonly listarUsuarios: ListarUsuariosUseCase,
    private readonly crearUsuario: CrearUsuarioUseCase,
    private readonly cambiarEstadoUsuario: CambiarEstadoUsuarioUseCase,
  ) {}

  @Get()
  listar() {
    return this.listarUsuarios.ejecutar();
  }

  @Post()
  crear(@Body() dto: CrearUsuarioDto) {
    return this.crearUsuario.ejecutar(dto);
  }

  /** Activa o desactiva una cuenta: PATCH /usuarios/:id/estado con { "activo": false } */
  @Patch(':id/estado')
  cambiarEstado(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CambiarEstadoDto,
    @UsuarioActual() solicitante: UsuarioAutenticado,
  ) {
    return this.cambiarEstadoUsuario.ejecutar({
      usuarioId: id,
      activo: dto.activo,
      solicitanteId: solicitante.sub,
    });
  }
}
