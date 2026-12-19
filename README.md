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
- PostgreSQL: una de estas opciones:
  - **Nube (recomendado, gratis):** crear una base en [Neon](https://neon.tech) o [Supabase](https://supabase.com) y copiar su URL de conexión.
  - **Local:** Docker Desktop y `docker compose up -d`, o PostgreSQL instalado.
- Celular Android con la app **Expo Go** (para probar la app móvil en desarrollo).

## Puesta en marcha (local)

### 1. Backend + base de datos

**Opción A: base local, sin cuentas (recomendada para desarrollar).**

```powershell
cd backend
copy .env.example .env      # ya viene configurado para la base local
npm install
npm run db:local            # terminal 1: deja la base corriendo (127.0.0.1:5433)
npm run start:dev           # terminal 2: http://localhost:3000/api/salud
npm test                    # pruebas unitarias de la regla de acceso
```

La primera vez, `db:local` crea las tablas y los datos de prueba. Los datos quedan en
`backend/.db-local/`, se conservan entre reinicios y nunca se suben a GitHub. Para volver a los
datos iniciales se ejecuta `npm run db:local:reiniciar`.
Es solo para desarrollo: está pensada para una persona probando en su PC.

**Opción B: Neon (la misma base que usa la versión publicada).** En `.env` pongan la URL de Neon y
`DATABASE_SSL=true`, y luego:

```powershell
npm run db:init             # crea tablas + datos de prueba (¡borra lo que haya!)
npm run start:dev
```

### 2. Sitio web

```powershell
cd web
copy .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

### 3. Escritorio

```powershell
cd desktop
npm install
npm run dev                 # abre la ventana de Electron
npm run dist                # genera release\SIGAE Control Setup 1.0.0.exe y la versión portable
```

> La primera vez que se ejecuta, Electron descarga su binario (~110 MB). npm 11 puede mostrar
> avisos de *install-scripts* (esbuild, electron-winstaller): son normales y no impiden compilar.
> La URL de la API se cambia desde la pantalla de inicio de sesión (sección **Servidor**).

### 4. Móvil

```powershell
cd mobile
copy .env.example .env      # usar la IP del PC en la red Wi-Fi, NO localhost
npm install
npx expo start              # escanear el QR de la terminal con Expo Go
```

Generar el **APK** (servicio gratuito de Expo, requiere una cuenta en https://expo.dev):

```powershell
npm install -g eas-cli
eas login
eas build -p android --profile preview   # al terminar, descargar el .apk del enlace
```

Antes de compilar, poner en `mobile/eas.json` la URL pública de la API (Render).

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

> El plan gratuito de Render suspende la API tras 15 min sin uso: la primera petición
> posterior puede tardar cerca de un minuto en responder.
