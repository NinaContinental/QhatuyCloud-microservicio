const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/db');

describe('Notificaciones ambientales', () => {
  let notificacionId;

  beforeAll(async () => {
    await app.listo;
  });

  afterAll(async () => {
    if (notificacionId) {
      await pool.query(
        'DELETE FROM notificaciones WHERE id = $1',
        [notificacionId]
      );
    }

    await pool.end();
  });

  test('Debe registrar una alerta ambiental', async () => {
    const respuesta = await request(app)
      .post('/notificaciones/ambiente')
      .send({
        sensor_id: 'sensor-almacen-01',
        temperatura: 28.5,
        humedad: 78,
        ubicacion: 'Almacen de textiles - Chinchero',
        timestamp: new Date().toISOString()
      });

    expect(respuesta.status).toBe(201);
    expect(respuesta.body.tipo).toBe('ambiente');
    expect(respuesta.body.datos.sensor_id).toBe('sensor-almacen-01');

    notificacionId = respuesta.body.id;
  });

  test('Debe rechazar datos ambientales inválidos', async () => {
    const respuesta = await request(app)
      .post('/notificaciones/ambiente')
      .send({
        sensor_id: '',
        temperatura: 'alta',
        humedad: 150,
        ubicacion: '',
        timestamp: 'fecha-invalida'
      });

    expect(respuesta.status).toBe(400);
  });

  test('Debe permitir consultar alertas ambientales', async () => {
    const respuesta = await request(app)
      .get('/notificaciones?tipo=ambiente');

    expect(respuesta.status).toBe(200);
    expect(Array.isArray(respuesta.body)).toBe(true);
  });
});
