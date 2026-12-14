/**
 * Escapa caracteres especiales para usar una cadena de forma literal dentro de una RegExp.
 * @param {string} text - Texto a escapar.
 * @returns {string} Texto seguro para construir una expresión regular.
 */
function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Construye una expresión regular que abarca desde `startText` hasta `endText`.
 * @param {string} startText - Texto inicial del bloque.
 * @param {string} endText - Texto final del bloque.
 * @returns {RegExp}
 */
function buildRangeRegExp(startText, endText) {
  const escapedStart = escapeRegExp(startText)
  const escapedEnd = escapeRegExp(endText).replace(/\\s$/, '')
  return new RegExp(`${escapedStart}[^]*${escapedEnd}`)
}

/**
 * Reemplaza un bloque de texto dentro de `content`.
 * Si `target` aparece de forma literal se reemplaza directamente; de lo contrario
 * utiliza las primeras y últimas líneas como anclas (útil cuando se limpiaron comentarios).
 * @param {string} content - Texto completo.
 * @param {string} target - Subcadena o bloque a reemplazar.
 * @param {string} replacement - Nuevo texto de reemplazo.
 * @returns {string}
 */
function replaceBlock(content, target, replacement) {
  if (!target) return content

  if (content.includes(target)) {
    return content.replace(target, () => replacement)
  }

  const lines = target.split(/\r?\n/)

  if (lines.length === 1) {
    if (target.length >= 100) {
      const startAnchor = target.slice(0, 50)
      const endAnchor = target.slice(-50)
      return content.replace(buildRangeRegExp(startAnchor, endAnchor), () => replacement)
    }
    return content.replace(new RegExp(escapeRegExp(target)), () => replacement)
  }

  const anchorSize = lines.length <= 3 ? 1 : 2
  const cleanLines = target.replace(/^\s\n/gm, '').split(/\r?\n/)
  const startAnchor = lines.slice(0, anchorSize).join('\r\n')
  const endAnchor = cleanLines.slice(-anchorSize).join('\r\n')

  return content.replace(buildRangeRegExp(startAnchor, endAnchor), () => replacement)
}

module.exports = {
  escapeRegExp,
  buildRangeRegExp,
  replaceBlock,
}
