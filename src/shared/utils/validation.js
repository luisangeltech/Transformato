/**
 * Determina si el parámetro recibido es un arreglo, una cadena u otro tipo.
 * @param {unknown} value
 * @returns {'array' | 'string' | 'other'}
 */
function getValueType(value) {
  if (Array.isArray(value)) return 'array'
  if (typeof value === 'string') return 'string'
  return 'other'
}

module.exports = {
  getValueType,
}
