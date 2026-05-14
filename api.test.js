const request   = require('supertest');
const mongoose  = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app         = require('../src/app');
const Gasto       = require('../src/models/Gasto');
const Presupuesto = require('../src/models/Presupuesto');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});
afterEach(async () => {
  await Gasto.deleteMany();
  await Presupuesto.deleteMany();
});

// ═══════════════════════════════════════════════
// GASTOS
// ═══════════════════════════════════════════════

describe('POST /api/gastos', () => {
  test('✅ crea gasto válido → 201', async () => {
    const res = await request(app).post('/api/gastos')
      .send({ nombre: 'Almuerzo', valor: 15000, categoria: 'Comida' });
    expect(res.status).toBe(201);
    expect(res.body.nombre).toBe('Almuerzo');
    expect(res.body._id).toBeDefined();
  });

  test('❌ rechaza sin nombre → 400', async () => {
    const res = await request(app).post('/api/gastos')
      .send({ valor: 5000, categoria: 'Comida' });
    expect(res.status).toBe(400);
    expect(res.body.errores).toBeDefined();
  });

  test('❌ rechaza valor negativo → 400', async () => {
    const res = await request(app).post('/api/gastos')
      .send({ nombre: 'Test', valor: -100, categoria: 'Comida' });
    expect(res.status).toBe(400);
  });

  test('❌ rechaza valor cero → 400', async () => {
    const res = await request(app).post('/api/gastos')
      .send({ nombre: 'Test', valor: 0, categoria: 'Comida' });
    expect(res.status).toBe(400);
  });

  test('❌ rechaza categoría inválida → 400', async () => {
    const res = await request(app).post('/api/gastos')
      .send({ nombre: 'Test', valor: 5000, categoria: 'Ropa' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/gastos', () => {
  test('✅ lista vacía al inicio', async () => {
    const res = await request(app).get('/api/gastos');
    expect(res.status).toBe(200);
    expect(res.body.gastos).toHaveLength(0);
    expect(res.body.total).toBe(0);
  });

  test('✅ retorna gastos creados', async () => {
    await Gasto.create([
      { nombre: 'Bus',  valor: 2600,  categoria: 'Transporte' },
      { nombre: 'Café', valor: 5000,  categoria: 'Comida' }
    ]);
    const res = await request(app).get('/api/gastos');
    expect(res.status).toBe(200);
    expect(res.body.gastos).toHaveLength(2);
  });
});

describe('GET /api/gastos/:id', () => {
  test('✅ obtiene gasto por ID', async () => {
    const g   = await Gasto.create({ nombre: 'Metro', valor: 5200, categoria: 'Transporte' });
    const res = await request(app).get(`/api/gastos/${g._id}`);
    expect(res.status).toBe(200);
    expect(res.body.nombre).toBe('Metro');
  });

  test('❌ retorna 404 para ID inexistente', async () => {
    const res = await request(app).get(`/api/gastos/${new mongoose.Types.ObjectId()}`);
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/gastos/:id', () => {
  test('✅ actualiza valor correctamente', async () => {
    const g   = await Gasto.create({ nombre: 'Pizza', valor: 30000, categoria: 'Comida' });
    const res = await request(app).put(`/api/gastos/${g._id}`).send({ valor: 35000 });
    expect(res.status).toBe(200);
    expect(res.body.valor).toBe(35000);
  });
});

describe('DELETE /api/gastos/:id', () => {
  test('✅ elimina gasto existente', async () => {
    const g   = await Gasto.create({ nombre: 'Taxi', valor: 20000, categoria: 'Transporte' });
    const res = await request(app).delete(`/api/gastos/${g._id}`);
    expect(res.status).toBe(200);
    expect(res.body.mensaje).toContain('eliminado');
  });

  test('❌ retorna 404 para ID inexistente', async () => {
    const res = await request(app).delete(`/api/gastos/${new mongoose.Types.ObjectId()}`);
    expect(res.status).toBe(404);
  });
});

describe('GET /api/gastos/categoria/:cat', () => {
  test('✅ filtra por categoría y calcula total', async () => {
    await Gasto.create([
      { nombre: 'Almuerzo', valor: 15000, categoria: 'Comida' },
      { nombre: 'Cena',     valor: 25000, categoria: 'Comida' },
      { nombre: 'Bus',      valor: 2600,  categoria: 'Transporte' }
    ]);
    const res = await request(app).get('/api/gastos/categoria/Comida');
    expect(res.status).toBe(200);
    expect(res.body.gastos).toHaveLength(2);
    expect(res.body.total).toBe(40000);
  });
});

// ═══════════════════════════════════════════════
// PRESUPUESTOS — lógica de negocio
// ═══════════════════════════════════════════════

describe('POST /api/presupuestos', () => {
  test('✅ crea presupuesto válido', async () => {
    const res = await request(app).post('/api/presupuestos')
      .send({ categoria: 'Comida', limite: 500000, umbralAlerta: 80 });
    expect(res.status).toBe(201);
    expect(res.body.limite).toBe(500000);
  });

  test('✅ actualiza presupuesto existente (upsert)', async () => {
    await request(app).post('/api/presupuestos').send({ categoria: 'Comida', limite: 300000 });
    const res = await request(app).post('/api/presupuestos').send({ categoria: 'Comida', limite: 500000 });
    expect(res.body.limite).toBe(500000);
  });

  test('❌ rechaza sin categoria → 400', async () => {
    const res = await request(app).post('/api/presupuestos').send({ limite: 500000 });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/presupuestos/verificar — lógica de negocio', () => {
  test('✅ detecta categoría que supera umbral', async () => {
    await Presupuesto.create({ categoria: 'Comida', limite: 100000, umbralAlerta: 80 });
    await Gasto.create({ nombre: 'Mercado', valor: 85000, categoria: 'Comida' });
    const res = await request(app).get('/api/presupuestos/verificar');
    expect(res.status).toBe(200);
    expect(res.body.hayAlertas).toBe(true);
    expect(res.body.enAlerta[0].porcentaje).toBe(85);
  });

  test('✅ no alerta cuando está bajo el umbral', async () => {
    await Presupuesto.create({ categoria: 'Ocio', limite: 300000, umbralAlerta: 80 });
    await Gasto.create({ nombre: 'Netflix', valor: 50000, categoria: 'Ocio' });
    const res = await request(app).get('/api/presupuestos/verificar');
    expect(res.body.hayAlertas).toBe(false);
  });

  test('✅ calcula disponible correctamente', async () => {
    await Presupuesto.create({ categoria: 'Salud', limite: 200000, umbralAlerta: 80 });
    await Gasto.create({ nombre: 'Farmacia', valor: 50000, categoria: 'Salud' });
    const res  = await request(app).get('/api/presupuestos/verificar');
    const item = res.body.alertas.find(a => a.categoria === 'Salud');
    expect(item.disponible).toBe(150000);
  });
});

// ═══════════════════════════════════════════════
// REPORTES
// ═══════════════════════════════════════════════

describe('GET /api/reportes/mensual', () => {
  test('✅ retorna total, cantidad y promedio del mes', async () => {
    await Gasto.create([
      { nombre: 'A', valor: 10000, categoria: 'Comida' },
      { nombre: 'B', valor: 20000, categoria: 'Transporte' }
    ]);
    const res = await request(app).get('/api/reportes/mensual');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(30000);
    expect(res.body.cantidad).toBe(2);
    expect(res.body.promedio).toBe(15000);
  });
});

describe('GET /api/reportes/categorias', () => {
  test('✅ agrupa y suma por categoría', async () => {
    await Gasto.create([
      { nombre: 'A', valor: 15000, categoria: 'Comida' },
      { nombre: 'B', valor: 10000, categoria: 'Comida' },
      { nombre: 'C', valor: 5000,  categoria: 'Transporte' }
    ]);
    const res    = await request(app).get('/api/reportes/categorias');
    const comida = res.body.categorias.find(c => c.categoria === 'Comida');
    expect(comida.total).toBe(25000);
    expect(res.body.totalGeneral).toBe(30000);
  });
});

// ═══════════════════════════════════════════════
// HEALTH & 404
// ═══════════════════════════════════════════════

describe('Infraestructura', () => {
  test('✅ /health retorna status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('✅ ruta inexistente retorna 404', async () => {
    const res = await request(app).get('/api/noexiste');
    expect(res.status).toBe(404);
  });
});
