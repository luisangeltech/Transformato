const { removeTabs, trimLines, collapseSpaces, removeEmptyLines } = require('../utils/text')

const INTELISIS_FORMAT_PATTERNS = {
  comments: /^;.*$/gm,
  emptyLines: /^\n[\s\t]*/gm,
  trailingBracket: /^\[$/m,
  leadingFieldWord: /^(?=\w)/gm,
  componentHeader: /^\[(?=.*?\]$)/gm,
  ampersand: /&/g,
  tab: /\t/g,
}

/**
 * Elimina comentarios de línea Intelisis (`; comentario`).
 * @param {string} text
 * @returns {string}
 */
function stripIntelisisComments(text) {
  return text.replace(INTELISIS_FORMAT_PATTERNS.comments, '')
}

/**
 * Elimina la marca `[` final agregada temporalmente como delimitador de análisis.
 * @param {string} text
 * @returns {string}
 */
function stripTrailingBracket(text) {
  return text.replace(INTELISIS_FORMAT_PATTERNS.trailingBracket, '')
}

/**
 * Elimina líneas vacías del contenido Intelisis.
 * @param {string} text
 * @returns {string}
 */
function stripEmptyLines(text) {
  return text.replace(INTELISIS_FORMAT_PATTERNS.emptyLines, '')
}

/**
 * Agrega un salto de línea con espacio antes de cada cabecera de componente `[...]`.
 * @param {string} text
 * @returns {string}
 */
function addSpacingBeforeComponents(text) {
  return text.replace(/^\[/gm, ' \n[')
}

/**
 * Agrega un salto de línea antes de cada cabecera `[Nombre]`.
 * @param {string} text
 * @returns {string}
 */
function addNewlineBeforeComponentHeader(text) {
  return text.replace(INTELISIS_FORMAT_PATTERNS.componentHeader, '\n[')
}

/**
 * Elimina texto basura (líneas vacías, tabuladores y `&`) y tabula el contenido de cada campo Intelisis.
 * @param {string} text
 * @returns {string}
 */
function formatIntelisisWithTabs(text) {
  let result = `${text}\n[`
  result = result
    .replace(INTELISIS_FORMAT_PATTERNS.emptyLines, '')
    .replace(INTELISIS_FORMAT_PATTERNS.tab, ' ')
    .replace(INTELISIS_FORMAT_PATTERNS.ampersand, '')
  result = result.replace(INTELISIS_FORMAT_PATTERNS.leadingFieldWord, '\t')
  return stripTrailingBracket(result)
}

/**
 * Normaliza espacios, tabulaciones, líneas vacías y cabeceras de componentes Intelisis.
 * @param {string} text
 * @returns {string}
 */
function normalizeIntelisisWhitespace(text) {
  let result = removeTabs(text)
  result = trimLines(result)
  result = collapseSpaces(result)
  result = removeEmptyLines(result)
  return addNewlineBeforeComponentHeader(result)
}

module.exports = {
  stripIntelisisComments,
  stripTrailingBracket,
  stripEmptyLines,
  addSpacingBeforeComponents,
  addNewlineBeforeComponentHeader,
  formatIntelisisWithTabs,
  normalizeIntelisisWhitespace,
}
