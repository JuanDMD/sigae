# SIGAE: Sistema Integral de Gestión de Accesos a Eventos

Proyecto ACA de **Arquitectura de Software (CUN)**. Es un sistema multiplataforma para administrar la
seguridad de eventos: boletas, carnets digitales del personal, permisos por zona y control de
acceso en las puertas con **QR dinámico**, **anti-passback** y **bitácora de auditoría**.

| Entorno | Tecnología | Usuario | Entregable |
|---|---|---|---|
| 🌐 Sitio web | React + Vite | Administrador | URL pública (Vercel) |
| 🖥️ Escritorio | Electron + React | Operador de puerta | `SIGAE Control.exe` (GitHub Releases) |
| 📱 Móvil | React Native + Expo | Asistente / guarda | `SIGAE.apk` (GitHub Releases) |
| ⚙️ Backend | NestJS + PostgreSQL | (los tres clientes) | API REST (Render) |

---

## Arquitectura

- **Modelo arquitectónico:** C4 (contexto, contenedores, componentes, código) con diagramas UML de
  secuencia y despliegue. Ver [docs/arquitectura/diagramas-c4.md](docs/arquitectura/diagramas-c4.md).
- **Estilo:** **cliente-servidor** (3 clientes + 1 API REST) con un backend en **monolito modular**
  bajo **arquitectura limpia / hexagonal** (puertos y adaptadores).

```
 [Web React]   [Escritorio Electron]   [Móvil Expo]      ← Clientes (presentación)
        \              |                  /
         \_____ HTTPS / REST + JWT ______/
                        |
              ┌──── API NestJS ──────────────┐
              │ presentation   → controladores, DTO, guards
              │ application    → casos de uso
              │ domain         → entidades, reglas, puertos
              │ infrastructure → PostgreSQL, JWT, bcrypt
              └──────────┬───────────────────┘
                    PostgreSQL
```

## Estructura del repositorio

```
sigae/
├── backend/                     API REST NestJS
│   ├── scripts/db-init.js       crea tablas y carga datos de prueba
│   └── src/
│       ├── shared/              base de datos, seguridad (guards JWT/roles), errores
│       └── modules/
│           ├── auth/            inicio de sesión
│           ├── usuarios/        gestión de usuarios
│           ├── eventos/         eventos y zonas
│           ├── credenciales/    boletas, carnets y QR dinámico
│           └── accesos/         validación en puerta + bitácora (núcleo del dominio)
│               ├── domain/          PoliticaAcceso (regla pura + pruebas unitarias)
│               ├── application/     ValidarAccesoUseCase, ConsultarBitacoraUseCase
│               ├── infrastructure/  PgRegistroAccesoRepository
│               └── presentation/    AccesosController, DTO
├── web/                         panel de administración (React)
├── desktop/                     puesto de control (Electron)
│   └── electron/                proceso principal y preload
├── mobile/                      app móvil (Expo)
├── database/
│   ├── schema.sql               tablas, índices y vista de ocupación
│   └── seed.sql                 datos de prueba
├── docs/
│   ├── arquitectura/            diagramas C4, secuencia, despliegue y ER
│   └── api.md                   contrato de la API
├── docker-compose.yml           PostgreSQL local (opcional)
└── render.yaml                  despliegue del backend en Render
```

---

## Requisitos

- [Node.js 22 LTS o superior](https://nodejs.org) (incluye npm)
- [Git](https://git-scm.com)
- PostgreSQL
- Celular Android con la app **Expo Go** 

## Usuarios de prueba (creados por `database/seed.sql`)

| Rol | Correo | Uso |
|---|---|---|
| ADMIN | `admin@sigae.test` | Panel web |
| OPERADOR | `operador@sigae.test` | Escritorio y modo guarda móvil |
| ASISTENTE | `asistente@sigae.test` | Boleta VIP (General + VIP) |
| ASISTENTE | `staff@sigae.test` | Carnet de personal (todas las zonas) |

Las contraseñas de prueba están documentadas al inicio de [database/seed.sql](database/seed.sql).
Son solo para desarrollo: en un entorno real deben cambiarse.

## Despliegue

| Pieza | Servicio | Configuración |
|---|---|---|
| Base de datos | Neon o Supabase | Ejecutar `npm run db:init` con la URL de la nube en `backend/.env` |
| API | Render | *New → Blueprint* con `render.yaml`; poner `DATABASE_URL` en el panel |
| Web | Vercel | *Root directory* `web`, variable `VITE_API_URL=https://<api>.onrender.com/api` |
| .exe / .apk | GitHub Releases | Subir los archivos generados a un *Release* `v1.0.0` |
