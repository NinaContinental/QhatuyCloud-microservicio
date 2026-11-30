
const esEnteroPositivo = v => Number.isInteger(v) && v > 0;
const esEnteroNoNegativo = v => Number.isInteger(v) && v >= 0;
const esTextoNoVacio = v => typeof v === 'string' && v.trim().length > 0;

function validarPedido(body) {
  const errores = [];
  const { pedido_id, comprador, producto_id, cantidad, estado } = body || {};

  if (!esEnteroPositivo(pedido_id)) errores.push('pedido_id debe ser un entero positivo');
  if (!esTextoNoVacio(comprador)) errores.push('comprador no puede estar vacío');
  if (!esEnteroPositivo(producto_id)) errores.push('producto_id debe ser un entero positivo');
  if (!esEnteroPositivo(cantidad)) errores.push('cantidad debe ser un entero mayor que cero');
  if (!esTextoNoVacio(estado)) errores.push('estado debe ser un texto válido');

  return errores;
}

function validarStockBajo(body) {
  const errores = [];
  const { itemId, nombre, stock, stockMinimo } = body || {};

  if (!esEnteroPositivo(itemId)) errores.push('itemId debe ser un entero positivo');
  if (!esTextoNoVacio(nombre)) errores.push('nombre no puede estar vacío');
  if (!esEnteroNoNegativo(stock)) errores.push('stock debe ser un entero mayor o igual a cero');
  if (!esEnteroNoNegativo(stockMinimo)) errores.push('stockMinimo debe ser un entero mayor o igual a cero');

  return errores;
}

function validarAmbiente(body) {
  const errores = [];
  const { sensor_id, temperatura, humedad, ubicacion, timestamp } = body || {};

  if (!esTextoNoVacio(sensor_id)) {
    errores.push('sensor_id no puede estar vacío');
  }

  if (typeof temperatura !== 'number' || !Number.isFinite(temperatura)) {
    errores.push('temperatura debe ser un número válido');
  }

  if (
    typeof humedad !== 'number' ||
    !Number.isFinite(humedad) ||
    humedad < 0 ||
    humedad > 100
  ) {
    errores.push('humedad debe ser un número entre 0 y 100');
  }

  if (!esTextoNoVacio(ubicacion)) {
    errores.push('ubicacion no puede estar vacía');
  }

  if (!esTextoNoVacio(timestamp) || Number.isNaN(Date.parse(timestamp))) {
    errores.push('timestamp debe ser una fecha válida');
  }

  return errores;
}

module.exports = {
  validarPedido,
  validarStockBajo,
  validarAmbiente
};
