const { CAMPOS_CONSECUTIVOS } = require('./constants')
const { uniqueArray, findDuplicates } = require('../utils/collections')
const { escapeRegExp, replaceBlock } = require('../utils/regex')
const {
  stripIntelisisComments,
  stripTrailingBracket,
  stripEmptyLines,
  addSpacingBeforeComponents,
} = require('./formatter')

/**
 * Convierte un texto con formato INI de Intelisis (`[Componente]\nCampo=Valor`) en un objeto JS.
 * @param {string} text
 * @returns {Record<string, Record<string, string>>}
 */
function parseIntelisisToObject(text) {
  const result = {}
  if (!/^\[.*?(?:\]$)/gm.test(text)) return result

  const components = text.match(/^\[.*?\]((\r|\n)((?!\[.*?\]).*))+/gm)
  if (!components) return result

  for (const componentBlock of components) {
    const titleMatch = componentBlock.match(/^\[.*?(?:\]$)/gm)
    if (!titleMatch) continue

    const title = titleMatch.join('').replace('[', '').replace(']', '')
    const lines = componentBlock.match(/^(\w|\().*/gm)
    if (!lines) continue

    result[title] = {}
    for (const line of lines) {
      const eqIndex = line.indexOf('=')
      const field = eqIndex !== -1 ? line.slice(0, eqIndex).replace(/'/g, "''") : 'NULL'
      const value = eqIndex !== -1 ? line.slice(eqIndex + 1).replace(/'/g, "''").trim() : 'NULL'

      if (result[title][field] === undefined) {
        result[title][field] = value
      }
    }
  }

  return result
}

/**
 * Calcula el siguiente nombre de campo consecutivo (ej. `SQL` -> `SQL002`, `SQL002` -> `SQL003`).
 * @param {string} fieldName
 * @returns {string}
 */
function getNextConsecutiveFieldName(fieldName) {
  const baseMatch = fieldName.match(/^(\w|\().+(?<!\d)/m)
  const baseName = baseMatch ? baseMatch[0] : fieldName

  if (!/\d{3}$/i.test(fieldName)) {
    return `${baseName}002`
  }

  const currentNumber = parseInt(fieldName.match(/\d{3}$/)[0], 10)
  return `${baseName}${String(currentNumber + 1).padStart(3, '0')}`
}

/**
 * Une en un objeto Intelisis todos los campos divididos con `<CONTINUA>` y sufijos `002`, `003`, etc.
 * Elimina los campos numerados redundantes tras concatenarlos en el campo base.
 * @param {Record<string, Record<string, string>>} obj
 * @returns {Record<string, Record<string, string>>}
 */
function mergeContinueFieldsInObject(obj) {
  for (const componentName of Object.keys(obj)) {
    const fields = obj[componentName]
    const numberedKeys = []

    for (const item of Object.keys(fields)) {
      if (/\d{3}$/i.test(item)) {
        numberedKeys.push(item)
        continue
      }

      if (/<CONTINUA>$/i.test(fields[item])) {
        let current = item
        let next = getNextConsecutiveFieldName(item)

        while (/<CONTINUA>$/i.test(fields[current]) && /^<CONTINUA>/i.test(fields[next])) {
          fields[item] = fields[item].replace(/<CONTINUA>$/i, '') + fields[next].replace(/^<CONTINUA>/i, '')
          current = next
          next = getNextConsecutiveFieldName(current)
        }

        fields[item] = fields[item].replace(/<CONTINUA>$/i, '')
      }
    }

    for (const key of numberedKeys) {
      delete fields[key]
    }
  }

  return obj
}

/**
 * Une líneas consecutivas (`Campo=...<CONTINUA>` + `Campo002=<CONTINUA>...`) dentro de un bloque de texto.
 * @param {string} fieldsText
 * @returns {string}
 */
function joinConsecutiveFieldLines(fieldsText) {
  const lines = fieldsText.split('\n')
  if (lines.length === 0) return ''

  let merged = /<CONTINUA>(\s+|)$/.test(lines[0])
    ? lines[0].replace(/<CONTINUA>(\s+|)$/, '')
    : lines[0]

  for (let i = 1; i < lines.length; i++) {
    const prevHasContinua = /<CONTINUA>(\s+|)$/.test(lines[i - 1])
    const currStartsContinua = /(?<=^.*?=)<CONTINUA>/m.test(lines[i])

    if (prevHasContinua && currStartsContinua) {
      merged += lines[i].replace(/^.*?=<CONTINUA>|<CONTINUA>/gm, '')
    }
  }

  return merged
}

/**
 * Ordena y une los campos consecutivos (`Campo002`, `Campo003`, ...) dentro de un componente en texto plano.
 * @param {string} componentText
 * @returns {string}
 */
function mergeConsecutiveFieldsInComponentText(componentText) {
  let updated = componentText

  for (const fieldName of CAMPOS_CONSECUTIVOS) {
    const escaped = escapeRegExp(fieldName)
    const numberedRegex = new RegExp(`^${escaped}\\d{3}=.*`, 'gim')
    if (!numberedRegex.test(updated)) continue

    const baseRegex = new RegExp(`^${escaped}=.*`, 'gim')
    const baseMatches = updated.match(baseRegex) || []
    const numberedMatches = updated.match(numberedRegex) || []
    const uniqueNumbered = uniqueArray(numberedMatches).sort()

    const combinedText = [...baseMatches, ...uniqueNumbered].join('\n')
    const mergedLine = joinConsecutiveFieldLines(combinedText)

    updated = updated.replace(numberedRegex, '')
    updated = updated.replace(baseRegex, mergedLine)
  }

  return updated
}

/**
 * Une campos consecutivos con `<CONTINUA>` directamente sobre el texto completo de un archivo Intelisis.
 * @param {string} content
 * @returns {string}
 */
function mergeContinueFieldsInText(content) {
  const cleanContent = stripIntelisisComments(content)
  const componentBlocks = cleanContent.match(/\[[\W\w]*?(?=^\[)/gm) || []

  let result = content
  for (const block of componentBlocks) {
    if (/^\w+\d{3}/m.test(block)) {
      const mergedBlock = mergeConsecutiveFieldsInComponentText(block)
      result = replaceBlock(result, block, mergedBlock)
    }
  }

  result = stripTrailingBracket(result)
  result = stripEmptyLines(result)
  return addSpacingBeforeComponents(result)
}

/**
 * Fusiona un objeto de componentes original con su archivo de sobrescritura `.esp`,
 * resolviendo campos `<CONTINUA>`, valores `<BR>` y duplicados en `ListaAcciones`.
 * @param {Record<string, Record<string, any>>} original
 * @param {Record<string, Record<string, any>>} especial
 * @param {string} fileName
 * @param {(msg: string) => void} [onLog]
 * @returns {Record<string, Record<string, any>>}
 */
function unifyComponents(original, especial, fileName, onLog = () => {}) {
  for (const comp of Object.keys(especial)) {
    const baseComp = comp.split('/')[1]
    if (!original[baseComp]) original[baseComp] = {}

    for (const field of Object.keys(especial[comp])) {
      if (original[baseComp][field] === especial[comp][field]) {
        onLog(`Estetico: en el componente: ${baseComp} el campo: ${field} y valor ya esta igual en el objeto original\n`)
      }
      original[baseComp][field] = especial[comp][field]
    }
  }

  mergeContinueFieldsInObject(original)

  for (const comp of Object.keys(original)) {
    for (const field of Object.keys(original[comp])) {
      const val = String(original[comp][field]).replace(/<BR>$/gm, '')
      original[comp][field] = /<BR>/gm.test(val) ? val.split('<BR>') : val
    }
  }

  if (original.Dialogo && original.Dialogo['ListaAcciones.Cambios']) {
    for (const entry of original.Dialogo['ListaAcciones.Cambios']) {
      original.Dialogo.ListaAcciones.push(entry.split('<TAB>')[1])
    }
    delete original.Dialogo['ListaAcciones.Cambios']
  }

  if (original.Dialogo && Array.isArray(original.Dialogo.ListaAcciones)) {
    const duplicates = findDuplicates(original.Dialogo.ListaAcciones)
    for (const dup of duplicates) {
      const idx = original.Dialogo.ListaAcciones.indexOf(dup)
      onLog(`Funcional: en el archivo: ${fileName} en ListaAcciones esta duplicado: ${dup}\n`)
      if (idx !== -1) original.Dialogo.ListaAcciones.splice(idx, 1)
    }
  }

  return original
}

module.exports = {
  parseIntelisisToObject,
  mergeContinueFieldsInObject,
  mergeContinueFieldsInText,
  unifyComponents,
}
