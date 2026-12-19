-- =====================================================================
-- SIGAE - Sistema Integral de Gestión de Accesos a Eventos
-- Esquema de base de datos (PostgreSQL 14+)
-- Ejecutar: psql "$DATABASE_URL" -f database/schema.sql
--      o:   cd backend && npm run db:init   (ejecuta schema + seed)
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;  -- gen_random_uuid() y crypt()

DROP VIEW  IF EXISTS v_ocupacion_zonas;
DROP TABLE IF EXISTS registros_acceso, credencial_zonas, credenciales, zonas, eventos, usuarios CASCADE;

-- ---------------------------------------------------------------------
-- Usuarios del sistema (administradores, operadores de puerta, asistentes)
-- ---------------------------------------------------------------------
CREATE TABLE usuarios (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre        VARCHAR(120) NOT NULL,
  email         VARCHAR(160) NOT NULL UNIQUE,
  documento     VARCHAR(30),
  password_hash TEXT         NOT NULL,
  rol           VARCHAR(20)  NOT NULL CHECK (rol IN ('ADMIN', 'OPERADOR', 'ASISTENTE')),
  activo        BOOLEAN      NOT NULL DEFAULT TRUE,
  creado_en     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- Eventos
-- ---------------------------------------------------------------------
CREATE TABLE eventos (
  id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre       VARCHAR(160) NOT NULL,
  descripcion  TEXT,
  lugar        VARCHAR(160) NOT NULL,
  fecha_inicio TIMESTAMPTZ  NOT NULL,
  fecha_fin    TIMESTAMPTZ  NOT NULL,
  aforo        INTEGER      NOT NULL CHECK (aforo > 0),
  creado_en    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_evento_fechas CHECK (fecha_fin > fecha_inicio)
);

-- ---------------------------------------------------------------------
-- Zonas de un evento (General, VIP, Backstage, ...)
-- ---------------------------------------------------------------------
CREATE TABLE zonas (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  evento_id   UUID        NOT NULL REFERENCES eventos (id) ON DELETE CASCADE,
  nombre      VARCHAR(80) NOT NULL,
  descripcion TEXT,
  aforo       INTEGER     CHECK (aforo > 0),          -- NULL = sin límite
  CONSTRAINT uq_zona_evento_nombre UNIQUE (evento_id, nombre)
);

-- ---------------------------------------------------------------------
-- Credenciales: boletas de asistentes o carnets digitales del personal
-- ---------------------------------------------------------------------
CREATE TABLE credenciales (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  evento_id  UUID        NOT NULL REFERENCES eventos (id) ON DELETE CASCADE,
  usuario_id UUID        NOT NULL REFERENCES usuarios (id),
  tipo       VARCHAR(20) NOT NULL CHECK (tipo IN ('BOLETA', 'CARNET_STAFF')),
  categoria  VARCHAR(40) NOT NULL,                      -- General, VIP, Logística, Seguridad...
  estado     VARCHAR(20) NOT NULL DEFAULT 'ACTIVA' CHECK (estado IN ('ACTIVA', 'REVOCADA')),
  emitida_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_credencial_evento_usuario UNIQUE (evento_id, usuario_id)
);

-- Zonas a las que una credencial tiene permiso de acceso (N:M)
CREATE TABLE credencial_zonas (
  credencial_id UUID NOT NULL REFERENCES credenciales (id) ON DELETE CASCADE,
  zona_id       UUID NOT NULL REFERENCES zonas (id)        ON DELETE CASCADE,
  PRIMARY KEY (credencial_id, zona_id)
);

-- ---------------------------------------------------------------------
-- Bitácora de auditoría: TODO intento de acceso queda registrado
-- ---------------------------------------------------------------------
CREATE TABLE registros_acceso (
  id            BIGSERIAL   PRIMARY KEY,
  evento_id     UUID        NOT NULL REFERENCES eventos (id)      ON DELETE CASCADE,
  zona_id       UUID        NOT NULL REFERENCES zonas (id)        ON DELETE CASCADE,
  credencial_id UUID                 REFERENCES credenciales (id) ON DELETE SET NULL,
  operador_id   UUID        NOT NULL REFERENCES usuarios (id),
  tipo          VARCHAR(10) NOT NULL CHECK (tipo IN ('ENTRADA', 'SALIDA')),
  resultado     VARCHAR(10) NOT NULL CHECK (resultado IN ('PERMITIDO', 'DENEGADO')),
  motivo        VARCHAR(40) NOT NULL,
  punto_control VARCHAR(80),
  fecha         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_registros_credencial_zona ON registros_acceso (credencial_id, zona_id, fecha DESC);
CREATE INDEX idx_registros_evento_fecha    ON registros_acceso (evento_id, fecha DESC);

-- ---------------------------------------------------------------------
-- Vista: personas dentro de cada zona (último movimiento permitido = ENTRADA)
-- ---------------------------------------------------------------------
CREATE VIEW v_ocupacion_zonas AS
SELECT z.id        AS zona_id,
       z.evento_id,
       z.nombre,
       z.aforo,
       COUNT(u.credencial_id) FILTER (WHERE u.tipo = 'ENTRADA') AS ocupacion
FROM zonas z
LEFT JOIN (
  SELECT DISTINCT ON (credencial_id, zona_id) credencial_id, zona_id, tipo
  FROM registros_acceso
  WHERE resultado = 'PERMITIDO' AND credencial_id IS NOT NULL
  ORDER BY credencial_id, zona_id, fecha DESC, id DESC
) u ON u.zona_id = z.id
GROUP BY z.id;
