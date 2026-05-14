# Gastos API — Backend Control de Gastos App

> Repositorio independiente del app Android.  
> Sprint 4 — Mínimo Producto Viable.

API REST con lógica de negocio para la app **Control de Gastos**, construida con Node.js + Express + MongoDB Atlas.

---

## ¿Por qué un backend separado?

La app Android delega toda la lógica de negocio a esta API:

| Responsabilidad | Dónde vive |
|-----------------|------------|
| Verificar si se supera el umbral de gasto | ✅ API `/presupuestos/verificar` |
| Calcular porcentaje gastado por categoría | ✅ API |
| Calcular monto disponible | ✅ API |
| Generar reporte mensual con promedio | ✅ API |
| Agrupar gastos por categoría (aggregate) | ✅ API — MongoDB |
| Mostrar datos en pantalla | App Android |
| Guardar offline sin red | App Android (SQLite/Room) |

---

## Stack

| Tecnología | Uso |
|------------|-----|
| Node.js 18+ | Runtime |
| Express 4.18 | Framework HTTP |
| MongoDB Atlas | Base de datos NoSQL en la nube |
| Mongoose 8 | ODM para MongoDB |
| Jest + Supertest | Pruebas unitarias y cobertura |
| mongodb-memory-server | MongoDB en memoria para tests |
| Helmet | Cabeceras de seguridad HTTP |
| Morgan | Logging de peticiones |
| CORS | Acceso desde la app Android |

---

## Instalación

```bash
# 1. Clonar este repositorio
git clone https://github.com/TU_USUARIO/gastos-api
cd gastos-api

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env y pegar tu URI de MongoDB Atlas
```

---

## Variables de entorno (.env)

```env
PORT=3000
MONGO_URI=mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/gastosapp
NODE_ENV=development
```

---

## Ejecutar

```bash
npm run dev    # Desarrollo con nodemon (recarga automática)
npm start      # Producción
```

---

## Endpoints

### Gastos

| Método | Ruta | Body requerido | Descripción |
|--------|------|----------------|-------------|
| GET | `/api/gastos` | — | Listar todos (paginado) |
| GET | `/api/gastos/:id` | — | Obtener por ID |
| GET | `/api/gastos/categoria/:cat` | — | Filtrar por categoría |
| POST | `/api/gastos` | `{nombre, valor, categoria}` | Crear gasto |
| PUT | `/api/gastos/:id` | campos a cambiar | Actualizar |
| DELETE | `/api/gastos/:id` | — | Eliminar |

### Presupuestos

| Método | Ruta | Body requerido | Descripción |
|--------|------|----------------|-------------|
| GET | `/api/presupuestos` | — | Listar todos |
| POST | `/api/presupuestos` | `{categoria, limite, umbralAlerta}` | Crear/actualizar |
| GET | `/api/presupuestos/verificar` | — | ⭐ Verificar umbrales |

### Reportes

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/reportes/mensual` | Resumen del mes actual |
| GET | `/api/reportes/categorias` | Agrupado por categoría |

---

## Ejemplos

```bash
# Crear gasto
curl -X POST http://localhost:3000/api/gastos \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Almuerzo","valor":15000,"categoria":"Comida"}'

# Crear presupuesto
curl -X POST http://localhost:3000/api/presupuestos \
  -H "Content-Type: application/json" \
  -d '{"categoria":"Comida","limite":500000,"umbralAlerta":80}'

# Verificar umbrales (lógica de negocio)
curl http://localhost:3000/api/presupuestos/verificar

# Reporte mensual
curl http://localhost:3000/api/reportes/mensual
```

---

## Pruebas y cobertura

```bash
npm test                  # Ejecutar los 20 tests
npm test -- --coverage    # Con reporte HTML de cobertura
```

**Cobertura mínima configurada:** 80% líneas, 80% funciones, 70% ramas.

---

## Exponer con NGROK (para conectar con la app Android)

```bash
# Terminal 1
npm start

# Terminal 2
ngrok http 3000
# Copiar URL generada, ejemplo: https://abc123.ngrok-free.app
# Pegar en ApiService.kt de la app Android como BASE_URL
```

---

## Estructura

```
gastos-api/
├── src/
│   ├── index.js                         # Punto de entrada
│   ├── app.js                           # Express + middlewares + rutas
│   ├── config/
│   │   └── db.js                        # Conexión MongoDB
│   ├── models/
│   │   ├── Gasto.js                     # Esquema Gasto
│   │   └── Presupuesto.js               # Esquema Presupuesto
│   ├── controllers/
│   │   ├── gastos.controller.js         # CRUD gastos
│   │   ├── presupuestos.controller.js   # Lógica de negocio ⭐
│   │   └── reportes.controller.js       # Reportes y estadísticas
│   └── routes/
│       ├── gastos.routes.js
│       ├── presupuestos.routes.js
│       └── reportes.routes.js
├── tests/
│   └── api.test.js                      # 20 pruebas con cobertura
├── .env.example
├── package.json
└── README.md
```
