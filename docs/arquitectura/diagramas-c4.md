# Arquitectura de SIGAE: modelo C4

El sistema se documenta con el **modelo C4** (Contexto → Contenedores → Componentes → Código)
y se complementa con diagramas UML de **secuencia**, **despliegue** y el **modelo entidad-relación**.
GitHub dibuja automáticamente los bloques `mermaid`. Para el documento IEEE se pueden exportar
como imagen desde https://mermaid.live.

---

## Nivel 1: Diagrama de contexto

```mermaid
flowchart TB
    admin["👤 Administrador del evento<br/><i>Configura eventos, zonas,<br/>usuarios y credenciales</i>"]
    operador["👤 Operador de puerta / guarda<br/><i>Valida accesos en la entrada<br/>de cada zona</i>"]
    asistente["👤 Asistente / personal<br/><i>Porta su boleta o carnet<br/>digital con QR</i>"]

    sigae["🛡️ SIGAE<br/>Sistema Integral de Gestión<br/>de Accesos a Eventos"]

    admin -- "Administra el evento (web)" --> sigae
    operador -- "Escanea QR y registra entradas/salidas<br/>(escritorio o móvil)" --> sigae
    asistente -- "Muestra su QR dinámico (móvil)" --> sigae

    classDef persona fill:#08427b,color:#fff,stroke:#052e56
    classDef sistema fill:#1168bd,color:#fff,stroke:#0b4884
    class admin,operador,asistente persona
    class sigae sistema
```

## Nivel 2: Diagrama de contenedores

```mermaid
flowchart TB
    admin["👤 Administrador"]
    operador["👤 Operador"]
    asistente["👤 Asistente"]

    subgraph SIGAE["SIGAE"]
        web["🌐 Panel web<br/><b>React + Vite</b><br/><i>Gestión de eventos, zonas,<br/>credenciales y bitácora</i>"]
        desk["🖥️ Puesto de control<br/><b>Electron + React</b> (.exe)<br/><i>Validación con lector USB<br/>o cámara web</i>"]
        movil["📱 App móvil<br/><b>React Native + Expo</b> (.apk)<br/><i>Carnet con QR dinámico<br/>y modo guarda</i>"]
        api["⚙️ API REST<br/><b>NestJS (Node.js)</b><br/><i>Reglas de negocio,<br/>seguridad JWT, auditoría</i>"]
        db[("🗄️ Base de datos<br/><b>PostgreSQL</b><br/><i>Usuarios, eventos, zonas,<br/>credenciales, bitácora</i>")]
    end

    admin --> web
    operador --> desk
    operador --> movil
    asistente --> movil

    web -- "HTTPS / JSON + JWT" --> api
    desk -- "HTTPS / JSON + JWT" --> api
    movil -- "HTTPS / JSON + JWT" --> api
    api -- "SQL (pg)" --> db

    classDef persona fill:#08427b,color:#fff,stroke:#052e56
    classDef contenedor fill:#438dd5,color:#fff,stroke:#2e6295
    classDef datos fill:#2f6f4f,color:#fff,stroke:#1f4d36
    class admin,operador,asistente persona
    class web,desk,movil,api contenedor
    class db datos
```

## Nivel 3: Componentes de la API (arquitectura hexagonal)

Cada módulo de negocio tiene cuatro capas. Las dependencias **apuntan hacia el dominio**:
la infraestructura implementa los puertos (interfaces) que define el dominio.

```mermaid
flowchart LR
    subgraph presentacion["Presentación (adaptadores de entrada)"]
        ctrlAuth["AuthController"]
        ctrlEv["EventosController"]
        ctrlCred["CredencialesController"]
        ctrlAcc["AccesosController"]
        guards["JwtAuthGuard · RolesGuard<br/>DomainErrorFilter"]
    end

    subgraph aplicacion["Aplicación (casos de uso)"]
        ucLogin["IniciarSesion"]
        ucEv["Crear/Listar Evento y Zona"]
        ucCred["EmitirCredencial · GenerarQr<br/>RevocarCredencial"]
        ucVal["ValidarAcceso"]
        ucBit["ConsultarBitacora"]
    end

    subgraph dominio["Dominio (núcleo)"]
        pol["PoliticaAcceso<br/><i>anti-passback, zonas,<br/>vigencia, aforo</i>"]
        ent["Entidades: Usuario, Evento,<br/>Zona, Credencial, RegistroAcceso"]
        puertos["Puertos: *Repository,<br/>TokenQr, TokenSesion,<br/>PasswordHasher"]
    end

    subgraph infraestructura["Infraestructura (adaptadores de salida)"]
        pg["Pg*Repository<br/>(SQL sobre PostgreSQL)"]
        jwt["JwtTokenQr · JwtTokenSesion"]
        bcrypt["BcryptPasswordHasher"]
    end

    ctrlAuth --> ucLogin
    ctrlEv --> ucEv
    ctrlCred --> ucCred
    ctrlAcc --> ucVal
    ctrlAcc --> ucBit
    ucVal --> pol
    ucLogin & ucEv & ucCred & ucVal & ucBit --> puertos
    pg -. implementa .-> puertos
    jwt -. implementa .-> puertos
    bcrypt -. implementa .-> puertos
```

## Nivel 4: Código del caso de uso principal (validar acceso)

```mermaid
classDiagram
    class AccesosController {
        +validar(dto, operador) ResultadoValidacion
        +bitacora(eventoId, limite)
    }
    class ValidarAccesoUseCase {
        -tokenQr: TokenQr
        -credenciales: CredencialRepository
        -eventos: EventoRepository
        -registros: RegistroAccesoRepository
        +ejecutar(cmd) ResultadoValidacion
    }
    class PoliticaAcceso {
        +evaluar(ContextoAcceso) DecisionAcceso
    }
    class TokenQr {
        <<interface>>
        +firmar(credencialId) QrFirmado
        +verificar(token) string
    }
    class CredencialRepository {
        <<interface>>
        +buscarPorId(id) Credencial
        +obtenerVista(id) CredencialVista
    }
    class RegistroAccesoRepository {
        <<interface>>
        +registrar(registro) RegistroAcceso
        +ultimoMovimientoPermitido(cred, zona) TipoMovimiento
    }
    class JwtTokenQr
    class PgCredencialRepository
    class PgRegistroAccesoRepository

    AccesosController --> ValidarAccesoUseCase
    ValidarAccesoUseCase --> PoliticaAcceso
    ValidarAccesoUseCase --> TokenQr
    ValidarAccesoUseCase --> CredencialRepository
    ValidarAccesoUseCase --> RegistroAccesoRepository
    TokenQr <|.. JwtTokenQr
    CredencialRepository <|.. PgCredencialRepository
    RegistroAccesoRepository <|.. PgRegistroAccesoRepository
```

---

## Diagrama de secuencia: validación de un acceso en la puerta

```mermaid
sequenceDiagram
    autonumber
    actor A as Asistente (app móvil)
    actor O as Operador (escritorio)
    participant API as API NestJS
    participant UC as ValidarAccesoUseCase
    participant POL as PoliticaAcceso
    participant DB as PostgreSQL

    A->>API: GET /credenciales/{id}/qr (JWT sesión)
    API-->>A: token QR firmado (vence en 30 s)
    Note over A: Muestra el QR y lo renueva solo
    O->>O: Escanea el QR (lector USB / cámara)
    O->>API: POST /accesos/validar {token, zonaId, ENTRADA}
    API->>API: JwtAuthGuard + RolesGuard (OPERADOR)
    API->>UC: ejecutar(cmd)
    UC->>DB: buscar zona y evento
    UC->>UC: verificar firma y vigencia del QR
    UC->>DB: credencial + zonas permitidas
    UC->>DB: último movimiento permitido (anti-passback)
    UC->>POL: evaluar(contexto)
    POL-->>UC: {permitido, motivo}
    UC->>DB: INSERT registros_acceso (auditoría)
    UC-->>API: resultado
    API-->>O: ✔ Acceso concedido / ✖ motivo
```

## Diagrama de despliegue

```mermaid
flowchart LR
    subgraph usuario["Dispositivos de los usuarios"]
        nav["Navegador web"]
        pc["PC Windows<br/>SIGAE Control.exe"]
        cel["Celular Android<br/>SIGAE.apk"]
    end

    subgraph nube["Nube (planes gratuitos)"]
        vercel["Vercel<br/>Sitio estático React"]
        render["Render<br/>Web Service Node.js<br/>API NestJS"]
        neon[("Neon / Supabase<br/>PostgreSQL")]
    end

    nav -- HTTPS --> vercel
    nav -- "HTTPS /api" --> render
    pc -- "HTTPS /api" --> render
    cel -- "HTTPS /api" --> render
    render -- "TLS 5432" --> neon
```

## Modelo entidad-relación

```mermaid
erDiagram
    USUARIOS ||--o{ CREDENCIALES : "porta"
    EVENTOS ||--o{ ZONAS : "tiene"
    EVENTOS ||--o{ CREDENCIALES : "emite"
    CREDENCIALES ||--o{ CREDENCIAL_ZONAS : "permite"
    ZONAS ||--o{ CREDENCIAL_ZONAS : "autoriza"
    ZONAS ||--o{ REGISTROS_ACCESO : "registra"
    CREDENCIALES |o--o{ REGISTROS_ACCESO : "genera"
    USUARIOS ||--o{ REGISTROS_ACCESO : "opera"

    USUARIOS {
        uuid id PK
        varchar nombre
        varchar email UK
        varchar documento
        text password_hash
        varchar rol
        boolean activo
    }
    EVENTOS {
        uuid id PK
        varchar nombre
        varchar lugar
        timestamptz fecha_inicio
        timestamptz fecha_fin
        int aforo
    }
    ZONAS {
        uuid id PK
        uuid evento_id FK
        varchar nombre
        int aforo
    }
    CREDENCIALES {
        uuid id PK
        uuid evento_id FK
        uuid usuario_id FK
        varchar tipo
        varchar categoria
        varchar estado
    }
    CREDENCIAL_ZONAS {
        uuid credencial_id PK
        uuid zona_id PK
    }
    REGISTROS_ACCESO {
        bigint id PK
        uuid zona_id FK
        uuid credencial_id FK
        uuid operador_id FK
        varchar tipo
        varchar resultado
        varchar motivo
        timestamptz fecha
    }
```
