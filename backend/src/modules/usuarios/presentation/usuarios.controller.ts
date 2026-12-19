import { Body, Controller, Get, Post } from '@nestjs/common';
import { Roles } from '../../../shared/seguridad/roles.decorator';
import { CrearUsuarioUseCase } from '../application/crear-usuario.use-case';
import { ListarUsuariosUseCase } from '../application/listar-usuarios.use-case';
import { CrearUsuarioDto } from './crear-usuario.dto';

@Controller('usuarios')
@Roles('ADMIN')
export class UsuariosController {
  constructor(
    private readonly listarUsuarios: ListarUsuariosUseCase,
    private readonly crearUsuario: CrearUsuarioUseCase,
  ) {}

  @Get()
  listar() {
    return this.listarUsuarios.ejecutar();
  }

  @Post()
  crear(@Body() dto: CrearUsuarioDto) {
    return this.crearUsuario.ejecutar(dto);
  }
}
