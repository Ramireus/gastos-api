# Manual Técnico — Control de Gastos App
## Sprint 4 — Versión 4.0

---

## Arquitectura general

```
┌─────────────────────────────────────────────────────────────────┐
│                     APP ANDROID                                 │
│  UI (Jetpack Compose)                                           │
│       │                                                         │
│  GastoViewModel (MVVM)                                          │
│       │                                                         │
│  GastoRepository (offline-first)                                │
│    ├── Room / SQLite  ← siempre primero                         │
│    ├── Retrofit → API REST                                      │
│    └── FirestoreService → Firebase                              │
└──────────────────┬──────────────────────────────────────────────┘
                   │ HTTP / NGROK
                   ▼
┌─────────────────────────────────────────────────────────────────┐
│                  API REST (gastos-api)                          │
│  Node.js + Express                                              │
│    ├── /api/gastos        CRUD                                  │
│    ├── /api/presupuestos  lógica de negocio ⭐                  │
│    └── /api/reportes      estadísticas                          │
│                   │                                             │
│             MongoDB Atlas (NoSQL)                               │
└─────────────────────────────────────────────────────────────────┘
                   │
          Firebase Firestore (respaldo NoSQL)
```

---

## Repositorios

| Proyecto | URL |
|----------|-----|
| App Android | https://github.com/TU_USUARIO/ControlGastosApp |
| API Backend | https://github.com/TU_USUARIO/gastos-api |

---

## Stack tecnológico

### App Android

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| Kotlin | 2.0 | Lenguaje |
| Jetpack Compose | 1.7 | UI declarativa |
| Room | 2.6.1 | SQLite local |
| Retrofit | 2.9.0 | Consumo API REST |
| OkHttp | 4.12.0 | HTTP + WebSocket |
| Firebase Firestore | 32.7.0 | NoSQL en la nube |
| Coroutines | 1.8.0 | Programación asíncrona |
| ViewModel | 2.8.7 | MVVM |
| JUnit 4 | 4.13.2 | Tests unitarios |

### API Backend

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| Node.js | 18+ | Runtime |
| Express | 4.18 | Framework HTTP |
| Mongoose | 8.0 | ODM MongoDB |
| MongoDB Atlas | 6+ | Base de datos NoSQL |
| Jest | 29 | Framework de tests |
| Supertest | 6.3 | Tests HTTP |
| mongodb-memory-server | 9.1 | BD en memoria para tests |
| Helmet | 7 | Seguridad HTTP |

---

## Configuración del entorno de desarrollo

### Requisitos previos

```
Node.js >= 18
npm >= 9
Android Studio Hedgehog o superior
JDK 11
MongoDB Atlas (cuenta gratuita)
Firebase Console (cuenta gratuita)
NGROK (cuenta gratuita)
```

### 1. Configurar MongoDB Atlas

1. Crear cuenta en https://cloud.mongodb.com
2. Crear un cluster gratuito (M0)
3. Crear base de datos: `gastosapp`
4. Crear usuario de BD con permisos de lectura/escritura
5. Agregar IP `0.0.0.0/0` en Network Access (para NGROK)
6. Copiar la URI de conexión:
   ```
   mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/gastosapp
   ```

### 2. Configurar y ejecutar la API

```bash
git clone https://github.com/TU_USUARIO/gastos-api
cd gastos-api
npm install
cp .env.example .env
# Pegar URI de MongoDB en .env
npm run dev
```

Verificar: `curl http://localhost:3000/health`

### 3. Exponer la API con NGROK

```bash
ngrok http 3000
# Copiar URL generada, ejemplo:
# https://abc123.ngrok-free.app
```

### 4. Configurar Firebase

1. Crear proyecto en https://console.firebase.google.com
2. Agregar app Android con package: `com.example.controlgastosapp`
3. Descargar `google-services.json`
4. Copiar a `app/google-services.json`
5. Activar Firestore en modo test

### 5. Configurar la app Android

En `network/ApiService.kt`:
```kotlin
// Para emulador:
private const val BASE_URL = "http://10.0.2.2:3000/api/"

// Para dispositivo físico con NGROK:
private const val BASE_URL = "https://abc123.ngrok-free.app/api/"
```

En `app/build.gradle.kts` agregar los plugins:
```kotlin
id("com.google.devtools.ksp")
id("com.google.gms.google-services")
```

En `settings.gradle.kts` (plugins):
```kotlin
id("com.google.devtools.ksp") version "2.0.0-1.0.21" apply false
id("com.google.gms.google-services") version "4.4.0" apply false
```

### 6. Ejecutar tests

```bash
# Tests de la API
cd gastos-api
npm test

# Reporte de cobertura HTML
npm test -- --coverage
# Abrir: coverage/lcov-report/index.html

# Tests Android
./gradlew test
```

---

## Estructura de la base de datos

### MongoDB Atlas — Colección `gastos`

```json
{
  "_id": "ObjectId",
  "nombre": "String (requerido, max 100)",
  "valor": "Number (requerido, min 1)",
  "categoria": "Enum: Comida|Transporte|Ocio|Salud|Otros",
  "fecha": "Date (default: now)",
  "usuarioId": "String (default: 'default')",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### MongoDB Atlas — Colección `presupuestos`

```json
{
  "_id": "ObjectId",
  "categoria": "Enum (unique)",
  "limite": "Number (min 1000)",
  "umbralAlerta": "Number (50-95, default 80)",
  "usuarioId": "String"
}
```

### SQLite (Room) — Tabla `gastos`

```sql
CREATE TABLE gastos (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre       TEXT    NOT NULL,
    valor        REAL    NOT NULL,
    categoria    TEXT    NOT NULL,
    fecha        INTEGER NOT NULL DEFAULT (strftime('%s','now')*1000),
    mongoId      TEXT    NOT NULL DEFAULT '',
    sincronizado INTEGER NOT NULL DEFAULT 0
);
```

### Firestore — Colección `gastos`

```
gastos/{docId}
  nombre:    string
  valor:     number
  categoria: string
  fecha:     number (timestamp ms)
  mongoId:   string
```

---

## Flujo de datos completo

### Agregar un gasto (offline-first)

```
1. Usuario toca "Agregar"
2. GastoViewModel.agregarGasto()
3. GastoRepository.insertar()
   ├── dao.insertar() → SQLite ← inmediato, sin red
   ├── api.crearGasto() → MongoDB Atlas (si hay red)
   │     └── dao.marcarSincronizado()
   └── FirestoreService.guardarGasto() (si hay red)
4. Flow<GastoEntity> notifica a la UI → lista se actualiza
5. api.verificarUmbrales() → _alertas.value se actualiza
```

### Verificar umbrales (lógica en el backend)

```
App → GET /api/presupuestos/verificar
API:
  1. Obtiene presupuestos de MongoDB
  2. Para cada categoría: busca gastos del mes actual
  3. Calcula: porcentaje = totalGastado / limite * 100
  4. Si porcentaje >= umbralAlerta: marca superaUmbral = true
  5. Retorna lista de alertas con disponible calculado
App ← { alertas, enAlerta, hayAlertas }
```

---

## Endpoints de la API

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/health` | Estado del servicio |
| GET | `/api/docs` | Documentación |
| GET | `/api/gastos` | Listar (paginado) |
| POST | `/api/gastos` | Crear |
| GET | `/api/gastos/:id` | Obtener |
| PUT | `/api/gastos/:id` | Actualizar |
| DELETE | `/api/gastos/:id` | Eliminar |
| GET | `/api/gastos/categoria/:cat` | Filtrar |
| GET | `/api/presupuestos` | Listar |
| POST | `/api/presupuestos` | Crear/actualizar |
| GET | `/api/presupuestos/verificar` | ⭐ Lógica de negocio |
| GET | `/api/reportes/mensual` | Resumen mes |
| GET | `/api/reportes/categorias` | Por categoría |

---

## Cobertura de pruebas

### API (Jest)
- **20 casos de prueba**
- Cobertura mínima configurada: 80% líneas, 80% funciones
- BD en memoria con `mongodb-memory-server` — no requiere MongoDB real para los tests

### Android (JUnit)
- **18 casos de prueba**
- Cubre HU-01 al HU-05
- Pruebas de lógica pura sin dependencias de Android

---

## Generación del APK

```bash
# En Android Studio:
Build → Generate Signed Bundle/APK → APK
→ Crear keystore nuevo
→ Build Variant: release
→ El APK queda en: app/release/app-release.apk

# Por línea de comandos:
./gradlew assembleRelease
# APK en: app/build/outputs/apk/release/
```

---

## Variables de entorno de la API

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `PORT` | Puerto del servidor | `3000` |
| `MONGO_URI` | URI de MongoDB Atlas | `mongodb+srv://...` |
| `NODE_ENV` | Entorno | `development` / `production` |
