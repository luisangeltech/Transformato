/**
 * Reglas de validación para decidir si el contenido de un campo debe extraerse.
 * @param {string} field
 * @param {Record<string, unknown>} componentObj
 * @returns {boolean}
 */
function applyRules(field, componentObj) {
  if (field === 'Expresion') {
    return componentObj.TipoAccion === 'Expresion'
  }
  return true
}

module.exports = {
  applyRules,
}
