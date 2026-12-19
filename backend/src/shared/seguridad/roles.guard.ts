import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Rol } from '../domain/rol';
import { ROLES_KEY } from './roles.decorator';
import { UsuarioAutenticado } from './usuario-autenticado';

/** Guard global: si la ruta declara @Roles(...), el usuario debe tener uno de ellos. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Rol[] | undefined>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!roles || roles.length === 0) return true;

    const usuario = ctx.switchToHttp().getRequest<{ usuario?: UsuarioAutenticado }>().usuario;
    if (!usuario || !roles.includes(usuario.rol)) {
      throw new ForbiddenException('No tiene permisos para realizar esta acción');
    }
    return true;
  }
}
