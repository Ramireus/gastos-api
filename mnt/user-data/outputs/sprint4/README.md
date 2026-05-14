# Control de Gastos App — Sprint 4 MVP

App móvil Android para control de gastos personales con backend propio, persistencia local y en la nube.

---

## Repositorios

| Recurso | Enlace |
|---------|--------|
| 📱 App Android | https://github.com/TU_USUARIO/ControlGastosApp |
| 🔧 API Backend | https://github.com/TU_USUARIO/gastos-api |
| 📋 Proyecto con HU | https://github.com/TU_USUARIO/ControlGastosApp/projects |

---

## Historias de Usuario — Trazabilidad completa

| ID | Historia | Sprint | Estado |
|----|----------|--------|--------|
| HU-01 | Como usuario quiero registrar un gasto con nombre, valor y categoría | Sprint 1 | ✅ |
| HU-02 | Como usuario quiero ver el total acumulado de mis gastos | Sprint 1 | ✅ |
| HU-03 | Como usuario quiero ver mis gastos por categoría con barras de progreso | Sprint 2–3 | ✅ |
| HU-04 | Como usuario quiero recibir notificaciones push cuando supero el 80% del presupuesto | Sprint 3 | ✅ |
| HU-05 | Como usuario quiero que mis gastos se guarden localmente aunque no tenga internet | Sprint 4 | ✅ |
| HU-06 | Como usuario quiero que mis gastos se respalden en la nube automáticamente | Sprint 4 | ✅ |
| HU-07 | Como usuario quiero que la app consulte un servicio externo para calcular mis alertas de presupuesto | Sprint 4 | ✅ |

---

## Sprint 1

**Funcionalidades:** registro de gastos en memoria, cálculo del total, validación de datos.

**Pruebas:** inserción correcta, valores negativos rechazados, total acumulado.

---

## Sprint 2

**Funcionalidades:** interfaz con Jetpack Compose, lista dinámica, total en tiempo real.

**Pruebas:** registro desde interfaz, datos inválidos, actualización automática.

---

## Sprint 3

**Funcionalidades:**
- Rediseño completo (tema oscuro, gradientes, 4 pantallas)
- Notificaciones push locales (HU-04)
- WebSocket + NGROK + servidor Node.js para alertas en tiempo real

**Pruebas:** 9 pruebas unitarias (validación, categorización, umbrales)

---

## Sprint 4 — MVP Final

### Nuevas funcionalidades

**HU-05 — SQLite (Room)**
- Todos los gastos se guardan en SQLite antes de intentar la red
- Estrategia offline-first: la app funciona sin internet
- Sincronización automática de pendientes cuando vuelve la conexión
- Flow reactivo: la UI se actualiza automáticamente al cambiar datos locales

**HU-06 — Firestore (NoSQL en la nube)**
- Cada gasto sincronizado se respalda en Firebase Firestore
- Acceso multi-dispositivo al historial de gastos
- Los presupuestos también se guardan en Firestore por categoría

**HU-07 — API REST propia (servicio web)**
- Backend en Node.js + Express + MongoDB Atlas
- Toda la lógica de negocio vive en la API: cálculo de umbrales, porcentajes, disponible
- La app Android consume la API con Retrofit
- Patrón Repository: Room → API → Firestore

### Arquitectura Sprint 4

```
App Android
    │
    ├── SQLite (Room)  ← SIEMPRE primero, offline-first
    │
    ├── Retrofit → API REST (Node.js + MongoDB Atlas)
    │                    └── Lógica de negocio
    │                        ├── Verificar umbrales
    │                        ├── Calcular porcentajes
    │                        └── Generar reportes
    │
    └── Firestore ← Respaldo NoSQL en la nube
```

### Pruebas Sprint 4

**API (Node.js) — 20 casos con cobertura ≥80%:**

| Grupo | Tests | Resultado |
|-------|-------|-----------|
| POST /gastos | 5 casos | ✅ PASS |
| GET /gastos | 2 casos | ✅ PASS |
| GET /gastos/:id | 2 casos | ✅ PASS |
| PUT /gastos/:id | 1 caso | ✅ PASS |
| DELETE /gastos/:id | 2 casos | ✅ PASS |
| GET /gastos/categoria | 1 caso | ✅ PASS |
| POST /presupuestos | 3 casos | ✅ PASS |
| GET /presupuestos/verificar | 3 casos | ✅ PASS |
| GET /reportes | 2 casos | ✅ PASS |
| Infraestructura | 2 casos | ✅ PASS |

**Android (Kotlin) — 18 casos:**

| Grupo | Tests | HU |
|-------|-------|----|
| Validación de gastos | 6 casos | HU-01 |
| Cálculo de totales | 2 casos | HU-02 |
| Categorización | 2 casos | HU-03 |
| Umbrales y alertas | 7 casos | HU-04 |
| Persistencia local | 2 casos | HU-05 |

---

## Tecnologías

| Tecnología | Uso |
|------------|-----|
| Kotlin + Jetpack Compose | App Android |
| Room (SQLite) | Persistencia local |
| Retrofit + OkHttp | Consumo API REST |
| Firebase Firestore | NoSQL en la nube |
| Node.js + Express | API REST backend |
| MongoDB Atlas | Base de datos NoSQL backend |
| NGROK | Túnel para desarrollo |
| Jest + Supertest | Tests backend |
| JUnit 4 | Tests Android |

---

## Estructura del proyecto Android

```
app/src/main/java/com/example/controlgastosapp/
├── MainActivity.kt              # UI principal (Sprint 3 base)
├── Gasto.kt                     # Modelo básico
├── GastoValidator.kt            # Validación y umbrales
├── NotificationService.kt       # Push local
├── GastoWebSocketClient.kt      # WebSocket (Sprint 3)
├── db/
│   ├── GastoEntity.kt           # Entidad Room (SQLite)
│   ├── GastoDao.kt              # DAO Room
│   └── AppDatabase.kt           # Singleton BD
├── network/
│   ├── ApiService.kt            # Retrofit + modelos
│   └── FirestoreService.kt      # Firestore
├── repository/
│   └── GastoRepository.kt       # Patrón Repository
└── viewmodel/
    └── GastoViewModel.kt        # ViewModel MVVM
```

---

## Uso de la aplicación

1. Abrir la app → dashboard con resumen del mes (desde API)
2. Tocar **"Nuevo gasto"** → se guarda en SQLite inmediatamente
3. En segundo plano: se sincroniza con MongoDB y Firestore
4. Al superar el 80%: notificación push + alerta en pestaña Alertas
5. Sin internet: funciona igual, sincroniza al reconectar

---

## Estado por sprint

| Sprint | Estado |
|--------|--------|
| Sprint 1 — Registro básico | ✅ Completado |
| Sprint 2 — Interfaz Compose | ✅ Completado |
| Sprint 3 — WebSocket + Push | ✅ Completado |
| Sprint 4 — MVP Final | ✅ Completado |
