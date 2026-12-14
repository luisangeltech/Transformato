const { removeTabs, trimLines, collapseSpaces, removeEmptyLines } = require('../utils/text')

const SQL_PATTERNS = {
  ansis: /SET(?:\s|\n)*(QUOTED_IDENTIFIER|ANSI_NULLS|ANSI_WARNINGS)(?:\s|\n)*(OFF|ON)|GO/gi,
  withNoLock: /(?:\s|\n)*with\s*\((?:\s|\n)*(row|no)lock(?:\s|\n)*\)(?:\s|\n)*/gi,
  lineComments: /(--+).*/gm,
  multiLineComments: /\/\*(?:[^/*]|\/(?!\*)|\*(?!\/))*\*\//g,
}

/**
 * Elimina sentencias SET ANSI_NULLS / QUOTED_IDENTIFIER / ANSI_WARNINGS y GO.
 * @param {string} text
 * @returns {string}
 */
function removeAnsiSettings(text) {
  return text.replace(SQL_PATTERNS.ansis, '')
}

/**
 * Elimina cláusulas `WITH (NOLOCK)` y `WITH (ROWLOCK)` dejando un espacio.
 * @param {string} text
 * @returns {string}
 */
function removeWithNoLock(text) {
  return text.replace(SQL_PATTERNS.withNoLock, ' ')
}

/**
 * Elimina comentarios de una línea (`-- ...`).
 * @param {string} text
 * @returns {string}
 */
function removeSqlLineComments(text) {
  return text.replace(SQL_PATTERNS.lineComments, '')
}

/**
 * Elimina comentarios multilínea de bloque SQL, incluyendo comentarios anidados.
 * @param {string} text
 * @returns {string}
 */
function removeSqlMultiLineComments(text) {
  let result = text
  while (SQL_PATTERNS.multiLineComments.test(result)) {
    SQL_PATTERNS.multiLineComments.lastIndex = 0
    result = result.replace(SQL_PATTERNS.multiLineComments, '')
  }
  return result
}

/**
 * Elimina todo tipo de comentarios SQL (multilínea y de línea).
 * @param {string} text
 * @returns {string}
 */
function removeSqlComments(text) {
  return removeSqlLineComments(removeSqlMultiLineComments(text))
}

/**
 * Aplica limpieza estándar de código SQL (políticas ANSI, NOLOCK, comentarios y espacios opcionales).
 * @param {string} text
 * @param {{ cleanWhitespace?: boolean }} [options]
 * @returns {string}
 */
function cleanSqlCode(text, options = {}) {
  let result = removeAnsiSettings(text)
  result = removeWithNoLock(result)
  result = removeSqlComments(result)

  if (options.cleanWhitespace) {
    result = removeTabs(result)
    result = trimLines(result)
    result = collapseSpaces(result)
    result = removeEmptyLines(result)
  }

  return result
}

module.exports = {
  SQL_PATTERNS,
  removeAnsiSettings,
  removeWithNoLock,
  removeSqlLineComments,
  removeSqlMultiLineComments,
  removeSqlComments,
  cleanSqlCode,
}
