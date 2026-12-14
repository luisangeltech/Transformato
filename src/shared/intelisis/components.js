const fs = require('fs')
const { readFileAutoEncoding } = require('../files/encoding')
const { escapeRegExp } = require('../utils/regex')
const { mergeObjects, removeEmptyObjects } = require('../utils/collections')
const { stripIntelisisComments } = require('./formatter')
const { parseIntelisisToObject, mergeContinueFieldsInText } = require('./parser')
const { applyRules } = require('./rules')

/**
 * Verifica si un archivo contiene cabeceras de componentes Intelisis (`[...]`).
 * @param {string} filePath
 * @returns {boolean}
 */
function hasComponents(filePath) {
  return /^\[.*?\]$/gm.test(fs.readFileSync(filePath).toString())
}

/**
 * Extrae el bloque de texto completo de un componente por nombre exacto.
 * @param {string} content
 * @param {string} componentName
 * @returns {string[] | null}
 */
function extractComponentByName(content, componentName) {
  const regex = new RegExp(
    `\\[\\b${escapeRegExp(componentName)}\\b\\]((\\n|\\r)(?!^\\[.+?\\]).*?$)+`,
    'gm'
  )
  return content.match(regex)
}

/**
 * Extrae un componente específico de un contenido Intelisis y lo devuelve como objeto.
 * @param {string} componentName
 * @param {string} content
 * @returns {Record<string, string> | undefined}
 */
function extractComponentAsObject(componentName, content) {
  const normalized = `${stripIntelisisComments(mergeContinueFieldsInText(content)).replace(/&/g, '')}\n`
  const parsed = parseIntelisisToObject(normalized)
  const titleRegex = new RegExp(`(?<=^\\[)(.*?${escapeRegExp(componentName)}|${escapeRegExp(componentName)})(?=\\])`, 'gm')
  const match = content.match(titleRegex)

  if (match && match.length > 0) {
    return parsed[match[0]]
  }
  return undefined
}

/**
 * Extrae múltiples componentes desde un archivo original o fusionado con un archivo de sobrescritura `.esp`.
 * @param {string[]} componentNames
 * @param {string} originalPath
 * @param {string} [overridePath]
 * @returns {Record<string, Record<string, string>>}
 */
function extractComponentsMerged(componentNames, originalPath, overridePath) {
  const originalContent = readFileAutoEncoding(originalPath)
  const overrideContent = overridePath ? readFileAutoEncoding(overridePath) : null
  const result = {}

  for (const name of componentNames) {
    const baseObj = extractComponentAsObject(name, originalContent)
    const espObj = overrideContent ? extractComponentAsObject(name, overrideContent) : null

    if (baseObj && espObj) {
      result[name] = { ...espObj, ...baseObj }
    } else if (baseObj || espObj) {
      result[name] = baseObj || espObj
    }
  }

  return result
}

/**
 * Extrae únicamente los campos indicados de cada componente del objeto y elimina componentes vacíos.
 * @param {string[]} allowedFields
 * @param {Record<string, Record<string, unknown>>} obj
 * @returns {Record<string, Record<string, unknown>>}
 */
function filterObjectFields(allowedFields, obj) {
  if (allowedFields.length === 0) return removeEmptyObjects(obj)

  const fieldRegex = new RegExp(`^\\b(${allowedFields.map(escapeRegExp).join('|')})\\b`, 'm')

  for (const comp of Object.keys(obj)) {
    for (const field of Object.keys(obj[comp])) {
      if (!fieldRegex.test(field)) {
        delete obj[comp][field]
      }
    }
  }

  return removeEmptyObjects(obj)
}

/**
 * Concatena el contenido de un campo específico en todos los componentes que cumplan las reglas.
 * @param {string} fieldName
 * @param {Record<string, Record<string, unknown>>} obj
 * @returns {string | undefined}
 */
function getFieldContentsAcrossComponents(fieldName, obj) {
  let content = ''

  for (const comp of Object.keys(obj)) {
    const componentObj = obj[comp]
    if (componentObj[fieldName] && applyRules(fieldName, componentObj)) {
      content += `${componentObj[fieldName]}\n`
    }
  }

  return content || undefined
}

/**
 * Extrae un mapa de `{ [componente]: { [campo]: valor } }` para una lista de componentes y campos.
 * @param {string[]} searchFields
 * @param {string[]} componentNames
 * @param {string} content
 * @param {string} [originalContent]
 * @returns {Record<string, Record<string, string>>}
 */
function extractComponentsFields(searchFields, componentNames, content, originalContent) {
  const extractSingle = text => {
    const normalized = stripIntelisisComments(`${text}\n[`).replace(/&/g, '')
    const parsed = parseIntelisisToObject(normalized)
    const filtered = {}

    for (const name of componentNames) {
      const compObj = parsed[name]
      if (!compObj) continue

      const picked = {}
      for (const field of searchFields) {
        if (compObj[field] !== undefined) picked[field] = compObj[field]
      }

      if (Object.keys(picked).length > 0) {
        filtered[name] = picked
      }
    }
    return filtered
  }

  const primary = extractSingle(content)
  if (!originalContent) return primary

  return mergeObjects(extractSingle(originalContent), primary)
}

/**
 * Extrae el nombre de archivo base desde una cabecera `[Archivo.frm/Componente]`.
 * @param {string} componentText
 * @returns {string}
 */
function getComponentFileName(componentText) {
  return componentText.replace(/(?<=\[.*?)\/.*\]$[^]*/gm, '').replace(/^\[/, '')
}

module.exports = {
  hasComponents,
  extractComponentByName,
  extractComponentAsObject,
  extractComponentsMerged,
  filterObjectFields,
  getFieldContentsAcrossComponents,
  extractComponentsFields,
  getComponentFileName,
}
