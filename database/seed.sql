-- =====================================================================
-- SIGAE - Datos de prueba
-- Requiere haber ejecutado schema.sql (usa pgcrypto para hashear claves).
--
-- Usuarios de prueba (SOLO para desarrollo):
--   admin@sigae.test      / Admin123*      -> ADMIN      (panel web)
--   operador@sigae.test   / Operador123*   -> OPERADOR   (escritorio / modo guarda móvil)
--   asistente@sigae.test  / Asistente123*  -> ASISTENTE  (boleta VIP en la app móvil)
--   staff@sigae.test      / Staff123*      -> ASISTENTE  (carnet de personal)
-- =====================================================================

INSERT INTO usuarios (id, nombre, email, documento, password_hash, rol) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'Administrador SIGAE', 'admin@sigae.test',     '1000000001', crypt('Admin123*',     gen_salt('bf', 10)), 'ADMIN'),
  ('a0000000-0000-4000-8000-000000000002', 'Operador Puerta 1',   'operador@sigae.test',  '1000000002', crypt('Operador123*',  gen_salt('bf', 10)), 'OPERADOR'),
  ('a0000000-0000-4000-8000-000000000003', 'Laura Asistente',     'asistente@sigae.test', '1000000003', crypt('Asistente123*', gen_salt('bf', 10)), 'ASISTENTE'),
  ('a0000000-0000-4000-8000-000000000004', 'Carlos Logística',    'staff@sigae.test',     '1000000004', crypt('Staff123*',     gen_salt('bf', 10)), 'ASISTENTE');

-- El evento se crea "en curso" respecto a la fecha en que se ejecuta el seed,
-- para que las validaciones de vigencia funcionen durante las pruebas.
INSERT INTO eventos (id, nombre, descripcion, lugar, fecha_inicio, fecha_fin, aforo) VALUES
  ('e0000000-0000-4000-8000-000000000001',
   'Festival Tecnológico CUN',
   'Evento de demostración para el proyecto ACA de Arquitectura de Software.',
   'Coliseo principal - Bogotá',
   NOW() - INTERVAL '1 day',
   NOW() + INTERVAL '60 days',
   600);

INSERT INTO zonas (id, evento_id, nombre, descripcion, aforo) VALUES
  ('b0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000001', 'General',   'Acceso general al recinto', 500),
  ('b0000000-0000-4000-8000-000000000002', 'e0000000-0000-4000-8000-000000000001', 'VIP',       'Palco VIP',                  80),
  ('b0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000001', 'Backstage', 'Solo personal autorizado',   20);

INSERT INTO credenciales (id, evento_id, usuario_id, tipo, categoria) VALUES
  ('c0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000003', 'BOLETA',       'VIP'),
  ('c0000000-0000-4000-8000-000000000002', 'e0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000004', 'CARNET_STAFF', 'Logística');

INSERT INTO credencial_zonas (credencial_id, zona_id) VALUES
  -- Boleta VIP: General + VIP (NO Backstage)
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001'),
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000002'),
  -- Carnet de staff: todas las zonas
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001'),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000002'),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000003');
