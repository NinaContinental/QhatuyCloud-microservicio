
const express = require('express');
const pool = require('./db');

const {
  validarPedido,
  validarStockBajo,
  validarAmbiente
} = require('./validaciones');

const app = express();
app.use(express.json());

// Crear o actualizar la tabla de notificaciones
app.listo = pool.iniciar(`
  CREATE TABLE IF NOT EXISTS notificaciones (
    id SERIAL PRIMARY KEY,
    tipo VARCHAR(20) NOT NULL,
    referencia_id INTEGER,
    mensaje TEXT NOT NULL,
    datos JSONB NOT NULL,
    fecha TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    leida BOOLEAN NOT NULL DEFAULT false
  );

  ALTER TABLE notificaciones
  DROP CONSTRAINT IF EXISTS notificaciones_tipo_check;

  ALTER TABLE notificaciones
  ADD CONSTRAINT notificaciones_tipo_check
  CHECK (tipo IN ('pedido', 'stock_bajo', 'ambiente'));
`);

// Validar identificadores
app.param('id', (req, res, next, id) => {
  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      error: 'El id debe ser un entero positivo'
    });
  }
  next();
});

// Registrar notificaciones en PostgreSQL
async function registrar(tipo, referenciaId, mensaje, datos) {
  const result = await pool.query(
    `INSERT INTO notificaciones
    (tipo, referencia_id, mensaje, datos)
    VALUES ($1, $2, $3, $4)
    RETURNING *`,
    [tipo, referenciaId, mensaje, JSON.stringify(datos)]
  );

  return result.rows[0];
}

// Estado del servicio
app.get('/health', (req, res) => {
  res.json({
    servicio: 'notificaciones',
    estado: 'ok'
  });
});

// Notificación de pedido
app.post('/notificaciones/pedido', async (req, res) => {
  const errores = validarPedido(req.body);

  if (errores.length) {
    return res.status(400).json({
      error: 'Datos inválidos',
      detalles: errores
    });
  }

  const { pedido_id, comprador, producto_id, cantidad, estado } = req.body;

  const mensaje = `Nuevo pedido registrado por ${comprador.trim()}. Producto ID: ${producto_id}. Cantidad: ${cantidad}.`;

  try {
    const notificacion = await registrar(
      'pedido',
      pedido_id,
      mensaje,
      {
        pedido_id,
        comprador: comprador.trim(),
        producto_id,
        cantidad,
        estado: estado.trim()
      }
    );

    res.status(201).json(notificacion);
  } catch (error) {
    console.error('Error al registrar aviso de pedido:', error.message);
    res.status(500).json({
      error: 'Error al registrar la notificación de pedido'
    });
  }
});

// Notificación de stock bajo
app.post('/notificaciones/stock-bajo', async (req, res) => {
  const errores = validarStockBajo(req.body);

  if (errores.length) {
    return res.status(400).json({
      error: 'Datos inválidos',
      detalles: errores
    });
  }

  const { itemId, nombre, stock, stockMinimo } = req.body;

  const mensaje = `Stock bajo: ${nombre.trim()}. Stock actual: ${stock}. Stock mínimo: ${stockMinimo}.`;

  try {
    const notificacion = await registrar(
      'stock_bajo',
      itemId,
      mensaje,
      { itemId, nombre: nombre.trim(), stock, stockMinimo }
    );

    res.status(201).json(notificacion);
  } catch (error) {
    console.error('Error al registrar alerta de stock bajo:', error.message);
    res.status(500).json({
      error: 'Error al registrar la alerta de stock bajo'
    });
  }
});

// Nueva notificación ambiental desde AWS IoT Core
app.post('/notificaciones/ambiente', async (req, res) => {
  const errores = validarAmbiente(req.body);

  if (errores.length) {
    return res.status(400).json({
      error: 'Datos ambientales inválidos',
      detalles: errores
    });
  }

  const {
    sensor_id,
    temperatura,
    humedad,
    ubicacion,
    timestamp
  } = req.body;

  const mensaje = `Alerta ambiental en ${ubicacion.trim()}: temperatura ${temperatura} °C y humedad ${humedad}%.`;

  try {
    const notificacion = await registrar(
      'ambiente',
      null,
      mensaje,
      {
        sensor_id: sensor_id.trim(),
        temperatura,
        humedad,
        ubicacion: ubicacion.trim(),
        timestamp
      }
    );

    res.status(201).json(notificacion);
  } catch (error) {
    console.error('Error al registrar alerta ambiental:', error.message);
    res.status(500).json({
      error: 'Error al registrar la alerta ambiental'
    });
  }
});

// Consultar notificaciones y aplicar filtros
app.get('/notificaciones', async (req, res) => {
  const { tipo, leida } = req.query;

  if (
    tipo !== undefined &&
    !['pedido', 'stock_bajo', 'ambiente'].includes(tipo)
  ) {
    return res.status(400).json({
      error: 'tipo debe ser pedido, stock_bajo o ambiente'
    });
  }

  if (
    leida !== undefined &&
    !['true', 'false'].includes(leida)
  ) {
    return res.status(400).json({
      error: 'leida debe ser true o false'
    });
  }

  const condiciones = [];
  const valores = [];

  if (tipo !== undefined) {
    valores.push(tipo);
    condiciones.push(`tipo = $${valores.length}`);
  }

  if (leida !== undefined) {
    valores.push(leida === 'true');
    condiciones.push(`leida = $${valores.length}`);
  }

  const where = condiciones.length
    ? `WHERE ${condiciones.join(' AND ')}`
    : '';

  try {
    const result = await pool.query(
      `SELECT * FROM notificaciones
       ${where}
       ORDER BY fecha DESC, id DESC`,
      valores
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error al consultar notificaciones'
    });
  }
});

// Consultar una notificación por ID
app.get('/notificaciones/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM notificaciones WHERE id = $1',
      [req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        error: 'Notificación no encontrada'
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error al consultar la notificación'
    });
  }
});

// Marcar notificación como leída
app.patch('/notificaciones/:id/leida', async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE notificaciones
       SET leida = true
       WHERE id = $1
       RETURNING *`,
      [req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        error: 'Notificación no encontrada'
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error al marcar la notificación como leída'
    });
  }
});

// Manejo de errores
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'JSON mal formado'
    });
  }

  console.error(err);

  res.status(500).json({
    error: 'Error interno del servidor'
  });
});

module.exports = app;
