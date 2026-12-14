const { pickTruthy } = require('../utils/collections')

const ACTION_TYPE_MAP = {
  Formas: 'frm',
  Reporte: 'rep',
  Dialogos: 'dlg',
}

const STRING_OBJECT_FIELD_MAP = {
  FormaPrevia: 'frm',
  AyudaForma: 'frm',
  AyudaVista: 'vis',
}

const INTLS_REF_PATTERNS = {
  dialog: /(?<=\bDialogo\b(|\s+)\((|\s+)<t>(|\s+))\w+(|[áñíóú]\w+)+(|(\.\w+(|[áñíóú]\w+))+)(?=(|\s+)<t>(|\s+)\))/gi,
  otherForm: /(?<=\bOtraforma\b(\s+|)\((\s+|)<T>)[^]*?(?=<T>[^]*?\))/gi,
  updateForm: /(?<=\b(Actualizar|)Forma(|Modal)\b(\s+|)\((\s+|)<T>(\s+|))[^\s]*?(?=(\s+|)<T>(\s+|)\))/gi,
  plugin: /(?<=Ejecutar(\s+|)\((\s+|)<T>.*?\\(\s+|))\w+([áñíóú]\w+|)+((\.\w+(|[áñíóú]\w+))+|)(?=\.exe)/gi,
  table: /\w+tbl\b/gi,
  report: /(?<=<T>)\w+(|[áñíóú]\w+)+(|(\.\w+(|[áñíóú]\w+))+)(?=(\s+|)\w+\.\d+\.\d+\.\d+(\s+|)<T>)|(?<=asigna(\s+|)\((\s+|)mavi\.reporte.*?<T>(\s+|))\w+(|[áñíóú]\w+)+(|(\.\w+(|[áñíóú]\w+))+)(?=(\s+|)<T>(\s+|)\))|(?<=\b(Reporte(Pantalla|Impresora))\b(|\((\s+|)reporte.*?)(|\s+)\((|\s+)<t>(|\s+))\w+(|[áñíóú]\w+)+(|(\.\w+(|[áñíóú]\w+))+)(?=(|\s+)<t>(|\s+)(\)|.*?\)))/gi,
  updateView: /(?<=ActualizarVista(|\s+)\((|\s+)<T>(|\s+))[^\s]*?(?=(|\s+)<T>(|\s+)\))/gi,
  view: /\w+vis\b(?=:\w+)|\w+vis\b/g,
  assignBlock: /(?<=\bAsigna\b(\s+|)\().*?((?=\().*?\).*?|)*(?=\)((\s+|)<BR>|))/gi,
  variableName: /(?<=^(\s+|))\w+([áñíóú]\w+|)+((\.\w+(|[áñíóú]\w+))+)(?=(\s+|),)|\b(mavi|dm\w+)([áñíóú]\w+|)+((\.\w+(|[áñíóú]\w+))+)/gim,
}

/**
 * Extrae todas las coincidencias de una o más expresiones regulares unidas por coma.
 * @param {string} text
 * @param {RegExp | RegExp[]} patterns
 * @returns {string | undefined}
 */
function matchJoined(text, patterns) {
  const list = Array.isArray(patterns) ? patterns : [patterns]
  const matches = []

  for (const pattern of list) {
    const found = text.match(pattern)
    if (found && found.length > 0) {
      matches.push(...found)
    }
  }

  return matches.length > 0 ? matches.join(',') : undefined
}

/**
 * Extrae nombres de variables asignadas mediante `Asigna(...)`.
 * @param {string} text
 * @returns {string | undefined}
 */
function extractVariables(text) {
  const assignMatches = text.match(INTLS_REF_PATTERNS.assignBlock)
  if (!assignMatches) return undefined

  return matchJoined(assignMatches.join('\n'), INTLS_REF_PATTERNS.variableName)
}

/**
 * Extrae referencias a objetos Intelisis (diálogos, formas, plugins, reportes, tablas, vistas, variables)
 * a partir del contenido de texto de un campo.
 * @param {string} text
 * @returns {Record<string, string> | undefined}
 */
function extractIntelisisReferences(text) {
  const refs = pickTruthy({
    dlg: matchJoined(text, INTLS_REF_PATTERNS.dialog),
    frm: matchJoined(text, [INTLS_REF_PATTERNS.otherForm, INTLS_REF_PATTERNS.updateForm]),
    plugin: matchJoined(text, INTLS_REF_PATTERNS.plugin),
    rep: matchJoined(text, INTLS_REF_PATTERNS.report),
    tbl: matchJoined(text, INTLS_REF_PATTERNS.table),
    variables: extractVariables(text),
    vis: matchJoined(text, [INTLS_REF_PATTERNS.updateView, INTLS_REF_PATTERNS.view]),
  })

  return Object.keys(refs).length > 0 ? refs : undefined
}

/**
 * Resuelve la referencia de objeto Intelisis asociada a campos de acción (`TipoAccion`, `FormaPrevia`, etc.).
 * @param {Record<string, Record<string, any>>} objMap
 * @param {string} componentName
 * @param {string} fieldName
 * @returns {{ objIntls?: Record<string, string> } | Record<string, string> | string | undefined}
 */
function extractActionReference(objMap, componentName, fieldName) {
  const component = { ...objMap[componentName] }

  if (fieldName === 'TipoAccion') {
    const actionType = /Reporte/i.test(component.TipoAccion)
      ? component.TipoAccion.replace(/(?<=Reporte).*/gi, '')
      : component.TipoAccion

    const targetKey = ACTION_TYPE_MAP[actionType]
    if (targetKey) {
      return { objIntls: { [targetKey]: component.ClaveAccion } }
    }
    return actionType
  }

  const refKey = STRING_OBJECT_FIELD_MAP[fieldName]
  if (refKey && typeof component[fieldName] === 'string') {
    return { [refKey]: component[fieldName] }
  }

  return undefined
}

/**
 * Asigna el objeto de referencia Intelisis sobre un campo `FormaPrevia`, `AyudaForma` o `AyudaVista`.
 * @param {Record<string, Record<string, any>>} objMap
 * @param {string} componentName
 * @param {string} fieldName
 */
function wrapComponentFieldReference(objMap, componentName, fieldName) {
  const refKey = STRING_OBJECT_FIELD_MAP[fieldName]
  if (!refKey) return

  const value = objMap[componentName]?.[fieldName]
  if (typeof value === 'string' && value.length > 0) {
    objMap[componentName][fieldName] = { objIntls: { [refKey]: value } }
  }
}

module.exports = {
  extractIntelisisReferences,
  extractActionReference,
  wrapComponentFieldReference,
}
