/**
 * Cuenta el número de líneas en un texto.
 * @param {string} text
 * @returns {number}
 */
function countLines(text) {
  if (!text) return 0
  return text.split(/\r\n|\r|\n/).length
}

/**
 * Cuenta los caracteres (excluyendo saltos de línea) en un texto.
 * @param {string} text
 * @returns {number}
 */
function countCharacters(text) {
  if (!text) return 0
  const matches = text.match(/./g)
  return matches ? matches.length : 0
}

/**
 * Elimina tabuladores del texto.
 * @param {string} text
 * @returns {string}
 */
function removeTabs(text) {
  return text.replace(/\t+/g, '')
}

/**
 * Elimina espacios al inicio y al final de cada línea, normalizando saltos de línea a `\n`.
 * @param {string} text
 * @returns {string}
 */
function trimLines(text) {
  return text
    .split(/\r\n|\r|\n/)
    .map(line => line.trim())
    .join('\n')
}

/**
 * Reduce múltiples espacios consecutivos dentro de cada línea a uno solo.
 * @param {string} text
 * @returns {string}
 */
function collapseSpaces(text) {
  return text
    .split(/\r\n|\r|\n/)
    .map(line => line.replace(/\s+/g, ' '))
    .join('\n')
}

/**
 * Elimina líneas vacías o que solo contienen espacios/tabuladores.
 * @param {string} text
 * @returns {string}
 */
function removeEmptyLines(text) {
  return text
    .split(/\r\n|\r|\n/)
    .filter(line => line.trim().length > 0)
    .join('\n')
}

module.exports = {
  countLines,
  countCharacters,
  removeTabs,
  trimLines,
  collapseSpaces,
  removeEmptyLines,
}
