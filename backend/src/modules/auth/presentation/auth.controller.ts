import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { Publico } from '../../../shared/seguridad/publico.decorator';
import { UsuarioActual } from '../../../shared/seguridad/usuario-actual.decorator';
import { UsuarioAutenticado } from '../../../shared/seguridad/usuario-autenticado';
import { IniciarSesionUseCase } from '../application/iniciar-sesion.use-case';
import { LoginDto } from './login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly iniciarSesion: IniciarSesionUseCase) {}

  @Publico()
  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.iniciarSesion.ejecutar(dto.email, dto.password);
  }

  @Get('perfil')
  perfil(@UsuarioActual() usuario: UsuarioAutenticado) {
    return { id: usuario.sub, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol };
  }
}
