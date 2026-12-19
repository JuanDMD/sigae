import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ContextoAcceso, PoliticaAcceso } from './politica-acceso';

const ahora = new Date('2027-03-20T20:00:00Z');

function contexto(cambios: Partial<ContextoAcceso> = {}): ContextoAcceso {
  return {
    tipo: 'ENTRADA',
    credencial: { eventoId: 'ev1', estado: 'ACTIVA', zonaIds: ['general', 'vip'] },
    zona: { id: 'vip', eventoId: 'ev1', aforo: 10 },
    evento: { fechaInicio: new Date('2027-03-20T00:00:00Z'), fechaFin: new Date('2027-03-21T00:00:00Z') },
    ultimoMovimiento: null,
    ocupacionActual: 0,
    ahora,
    ...cambios,
  };
}

describe('PoliticaAcceso', () => {
  it('concede la entrada a una credencial válida', () => {
    assert.deepEqual(PoliticaAcceso.evaluar(contexto()), { permitido: true, motivo: 'ACCESO_CONCEDIDO' });
  });

  it('niega una credencial inexistente', () => {
    assert.equal(PoliticaAcceso.evaluar(contexto({ credencial: null })).motivo, 'CREDENCIAL_NO_EXISTE');
  });

  it('niega una credencial revocada', () => {
    const c = contexto({ credencial: { eventoId: 'ev1', estado: 'REVOCADA', zonaIds: ['vip'] } });
    assert.equal(PoliticaAcceso.evaluar(c).motivo, 'CREDENCIAL_REVOCADA');
  });

  it('niega una credencial de otro evento', () => {
    const c = contexto({ credencial: { eventoId: 'ev2', estado: 'ACTIVA', zonaIds: ['vip'] } });
    assert.equal(PoliticaAcceso.evaluar(c).motivo, 'EVENTO_DIFERENTE');
  });

  it('niega una zona no autorizada', () => {
    const c = contexto({ zona: { id: 'backstage', eventoId: 'ev1', aforo: null } });
    assert.equal(PoliticaAcceso.evaluar(c).motivo, 'ZONA_NO_AUTORIZADA');
  });

  it('niega la entrada fuera de las fechas del evento', () => {
    const c = contexto({ ahora: new Date('2027-04-01T00:00:00Z') });
    assert.equal(PoliticaAcceso.evaluar(c).motivo, 'EVENTO_NO_VIGENTE');
  });

  it('aplica anti-passback: no permite dos entradas seguidas', () => {
    assert.equal(PoliticaAcceso.evaluar(contexto({ ultimoMovimiento: 'ENTRADA' })).motivo, 'ANTI_PASSBACK');
  });

  it('permite volver a entrar después de salir', () => {
    assert.equal(PoliticaAcceso.evaluar(contexto({ ultimoMovimiento: 'SALIDA' })).permitido, true);
  });

  it('niega la entrada con el aforo completo', () => {
    assert.equal(PoliticaAcceso.evaluar(contexto({ ocupacionActual: 10 })).motivo, 'AFORO_COMPLETO');
  });

  it('registra la salida solo si hubo entrada', () => {
    assert.equal(
      PoliticaAcceso.evaluar(contexto({ tipo: 'SALIDA', ultimoMovimiento: 'ENTRADA' })).motivo,
      'SALIDA_REGISTRADA',
    );
    assert.equal(PoliticaAcceso.evaluar(contexto({ tipo: 'SALIDA' })).motivo, 'SIN_ENTRADA_PREVIA');
  });
});
