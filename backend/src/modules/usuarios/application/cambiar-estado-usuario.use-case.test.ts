import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { DomainError } from '../../../shared/domain/domain-error';
import { Usuario } from '../domain/usuario';
import { UsuarioRepository } from '../domain/usuario.repository';
import { CambiarEstadoUsuarioUseCase } from './cambiar-estado-usuario.use-case';

/**
 * Repositorio falso en memoria: implementa el mismo puerto que PgUsuarioRepository.
 * Gracias a la arquitectura hexagonal el caso de uso se prueba sin base de datos.
 */
class RepositorioEnMemoria implements UsuarioRepository {
  escrituras = 0;

  constructor(private readonly datos: Usuario[]) {}

  async buscarPorEmail() {
    return null;
  }
  async buscarPorId(id: string) {
    return this.datos.find((u) => u.id === id) ?? null;
  }
  async listar() {
    return this.datos;
  }
  async crear(): Promise<Usuario> {
    throw new Error('no se usa en estas pruebas');
  }
  async cambiarEstado(id: string, activo: boolean) {
    const usuario = this.datos.find((u) => u.id === id);
    if (!usuario) return null;
    this.escrituras++;
    usuario.activo = activo;
    return usuario;
  }
}

const usuario = (id: string, activo = true): Usuario => ({
  id,
  nombre: `Usuario ${id}`,
  email: `${id}@sigae.test`,
  documento: null,
  rol: 'ASISTENTE',
  activo,
  creadoEn: new Date('2027-01-01T00:00:00Z'),
});

describe('CambiarEstadoUsuarioUseCase', () => {
  let repo: RepositorioEnMemoria;
  let casoDeUso: CambiarEstadoUsuarioUseCase;

  beforeEach(() => {
    repo = new RepositorioEnMemoria([usuario('admin'), usuario('laura'), usuario('carlos', false)]);
    casoDeUso = new CambiarEstadoUsuarioUseCase(repo);
  });

  it('desactiva a otro usuario', async () => {
    const r = await casoDeUso.ejecutar({ usuarioId: 'laura', activo: false, solicitanteId: 'admin' });
    assert.equal(r.activo, false);
    assert.equal(repo.escrituras, 1);
  });

  it('vuelve a activar una cuenta desactivada', async () => {
    const r = await casoDeUso.ejecutar({ usuarioId: 'carlos', activo: true, solicitanteId: 'admin' });
    assert.equal(r.activo, true);
  });

  it('rechaza que el administrador se desactive a sí mismo', async () => {
    await assert.rejects(
      casoDeUso.ejecutar({ usuarioId: 'admin', activo: false, solicitanteId: 'admin' }),
      (e: unknown) => e instanceof DomainError && e.tipo === 'INVALIDO',
    );
    assert.equal(repo.escrituras, 0);
  });

  it('responde NO_ENCONTRADO si el usuario no existe', async () => {
    await assert.rejects(
      casoDeUso.ejecutar({ usuarioId: 'nadie', activo: false, solicitanteId: 'admin' }),
      (e: unknown) => e instanceof DomainError && e.tipo === 'NO_ENCONTRADO',
    );
  });

  it('es idempotente: si ya está en ese estado no escribe en la base', async () => {
    const r = await casoDeUso.ejecutar({ usuarioId: 'laura', activo: true, solicitanteId: 'admin' });
    assert.equal(r.activo, true);
    assert.equal(repo.escrituras, 0);
  });
});
