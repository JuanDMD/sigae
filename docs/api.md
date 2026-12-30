# API REST de SIGAE

URL base: `http://localhost:3000/api` (local) o `https://<su-servicio>.onrender.com/api`.
Todas las rutas, excepto las marcadas como **pública**, requieren la cabecera
`Authorization: Bearer <accessToken>`.

| Método | Ruta | Rol | Descripción | Cliente que la usa |
|---|---|---|---|---|
| GET | `/salud` | pública | Estado de la API y de la base de datos | Todos |
| POST | `/auth/login` | pública | `{email, password}` → `{accessToken, usuario}` | Todos |
| GET | `/auth/perfil` | cualquiera | Usuario de la sesión | Web, móvil |
| GET | `/usuarios` | ADMIN | Lista de usuarios | Web |
| POST | `/usuarios` | ADMIN | `{nombre, email, documento?, password, rol}` | Web |
| PATCH | `/usuarios/:id/estado` | ADMIN | `{activo: boolean}` → usuario actualizado. Un usuario inactivo no puede iniciar sesión; nadie puede desactivar su propia cuenta (400) | Web |
| GET | `/eventos` | cualquiera | Lista de eventos | Todos |
| GET | `/eventos/:id` | cualquiera | Evento con sus zonas y su ocupación | Web |
| POST | `/eventos` | ADMIN | `{nombre, lugar, descripcion?, fechaInicio, fechaFin, aforo}` | Web |
| GET | `/eventos/:id/zonas` | cualquiera | Zonas del evento | Escritorio, móvil |
| POST | `/eventos/:id/zonas` | ADMIN | `{nombre, descripcion?, aforo?}` | Web |
| GET | `/credenciales?eventoId=` | ADMIN | Credenciales emitidas para un evento | Web |
| POST | `/credenciales` | ADMIN | `{eventoId, usuarioId, tipo, categoria, zonaIds[]}` | Web |
| PATCH | `/credenciales/:id/revocar` | ADMIN | Revoca la credencial | Web |
| GET | `/credenciales/mias` | cualquiera | Credenciales del usuario autenticado | Móvil |
| GET | `/credenciales/:id/qr` | titular o ADMIN | QR dinámico `{token, expiraEn, vigenciaSegundos}` | Móvil |
| POST | `/accesos/validar` | ADMIN, OPERADOR | `{token, zonaId, tipo: ENTRADA\|SALIDA, puntoControl?}` | Escritorio, móvil |
| GET | `/accesos?eventoId=&limite=` | ADMIN, OPERADOR | Bitácora de auditoría | Web |

## Motivos de la validación de acceso

| Motivo | Resultado | Significado |
|---|---|---|
| `ACCESO_CONCEDIDO` | ✔ | Entrada permitida |
| `SALIDA_REGISTRADA` | ✔ | Salida permitida |
| `QR_INVALIDO` | ✖ | QR falso o vencido (más de 30 s) |
| `CREDENCIAL_NO_EXISTE` | ✖ | La credencial fue eliminada |
| `CREDENCIAL_REVOCADA` | ✖ | El administrador revocó la credencial |
| `EVENTO_DIFERENTE` | ✖ | La credencial es de otro evento |
| `ZONA_NO_AUTORIZADA` | ✖ | La credencial no incluye esa zona |
| `EVENTO_NO_VIGENTE` | ✖ | Fuera de las fechas del evento |
| `ANTI_PASSBACK` | ✖ | Ya hay una entrada sin salida en esa zona |
| `SIN_ENTRADA_PREVIA` | ✖ | Se intentó registrar una salida sin entrada |
| `AFORO_COMPLETO` | ✖ | La zona está llena |

## Errores

Respuesta uniforme: `{ "statusCode": 409, "error": "CONFLICTO", "message": "..." }`.
Códigos: 400 datos inválidos, 401 sin sesión, 403 sin permiso, 404 no existe, 409 duplicado.
