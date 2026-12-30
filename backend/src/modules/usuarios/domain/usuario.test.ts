import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { normalizarEmail, validarCambioDeEstado } from './usuario';

describe('validarCambioDeEstado', () => {
  it('no permite que un administrador desactive su propia cuenta', () => {
    assert.equal(validarCambioDeEstado('u1', 'u1', false), 'No puede desactivar su propia cuenta');
  });

  it('permite desactivar a otro usuario', () => {
    assert.equal(validarCambioDeEstado('u1', 'u2', false), null);
  });

  it('permite activar cualquier cuenta', () => {
    assert.equal(validarCambioDeEstado('u1', 'u2', true), null);
    assert.equal(validarCambioDeEstado('u1', 'u1', true), null);
  });
});

describe('normalizarEmail', () => {
  it('quita espacios y pasa a minúsculas', () => {
    assert.equal(normalizarEmail('  Admin@SIGAE.test '), 'admin@sigae.test');
  });
});
