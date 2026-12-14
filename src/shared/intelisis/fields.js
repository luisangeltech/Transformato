const path = require('path')
const fs = require('fs')
const { readFileAutoEncoding } = require('../files/encoding')
const { appendFile, writeFile, copyFileToDirectory } = require('../files/fileManager')
const { escapeRegExp, replaceBlock } = require('../utils/regex')
const { getValueType } = require('../utils/validation')
const { uniqueArray } = require('../utils/collections')
const { stripIntelisisComments, stripTrailingBracket } = require('./formatter')
const { extractComponentByName } = require('./components')
const { parseIntelisisToObject, mergeContinueFieldsInObject } = require('./parser')

/**
 * Construye la expresión regular de condición a partir de un texto o arreglo de textos.
 * @param {string | string[] | RegExp} condition
 * @param {boolean} [strictEnd=true] - Si es `true` ancla la coincidencia al final de línea (`$`).
 * @returns {RegExp | string}
 */
function buildConditionRegExp(condition, strictEnd = true) {
  if (condition instanceof RegExp) return condition
  if (condition === '') return ''

  const type = getValueType(condition)

  if (type === 'string') {
    const flags = strictEnd ? 'gim' : 'gi'
    return new RegExp(strictEnd ? `${condition}$` : condition, flags)
  }

  if (type === 'array') {
    const parts = condition.map(item => `(?:${item})`)
    const joined = strictEnd ? parts.join('([^]*|)') : parts.join('|')
    const flags = strictEnd ? 'gim' : 'gi'
    return new RegExp(strictEnd ? `${joined}$` : joined, flags)
  }

  return ''
}

/**
 * Reemplaza el valor de un campo dentro de un componente Intelisis si cumple la condición.
 * @param {object} params
 * @param {RegExp} params.condition - Expresión regular que debe cumplir el campo actual.
 * @param {string} params.fileContent - Contenido completo del archivo (con `\n[` al final si aplica).
 * @param {string} params.fieldName - Nombre del campo a modificar.
 * @param {string} params.componentName - Nombre del componente `[Componente]`.
 * @param {string} params.newValue - Nuevo valor a asignar después del `=`.
 * @param {string} [params.reportPath] - Ruta del reporte de cambios.
 * @returns {string | false} Nuevo contenido del archivo o `false` si no aplicó el cambio.
 */
function updateFieldInComponent({
  condition,
  fileContent,
  fieldName,
  componentName,
  newValue,
  reportPath = path.join(process.cwd(), 'output', 'reporte.txt'),
}) {
  const escapedComp = escapeRegExp(componentName)
  const compExistsRegex = new RegExp(`\\[${escapedComp}\\]`, 'gi')

  if (!compExistsRegex.test(fileContent)) {
    appendFile(
      reportPath,
      `------------------------------------------------------------------\n` +
        `***  Omision  ***\n` +
        `No existe el componente: ${componentName}\n` +
        `------------------------------------------------------------------\n`
    )
    return false
  }

  const compRegex = new RegExp(`^\\[${escapedComp}\\][^]*?(?=^\\[)`, 'gim')
  const compMatches = fileContent.match(compRegex)
  if (!compMatches) return false

  const selectedComp = compMatches.join('')
  appendFile(
    reportPath,
    `------------------------------------------------------------------\n` +
      `***  Deteccion ***\n Componente: "${componentName}"\n`
  )

  const fieldRegex = new RegExp(`^${escapeRegExp(fieldName)}=.*`, 'gim')
  if (!fieldRegex.test(selectedComp)) {
    appendFile(
      reportPath,
      `------------------------------------------------------------------\n` +
        `***  Omicion  ***\n` +
        `No existe el campo: "${fieldName}"\n` +
        `------------------------------------------------------------------\n`
    )
    return false
  }

  const fieldContent = selectedComp.match(fieldRegex).join('')
  appendFile(
    reportPath,
    `    --------------------------------\n` +
      `       Campo: "${fieldName}"\n` +
      `       Extraccion: "${fieldContent}"\n`
  )

  if (condition instanceof RegExp && !condition.test(fieldContent)) {
    appendFile(
      reportPath,
      `------------------------------------------------------------------\n` +
        `***  Omicion  ***\n` +
        `------------------------------------------------------------------\n` +
        `Campo sin cumplir la condicion: "${condition}"\n` +
        `En el Componente: "${componentName}"\n`
    )
    return false
  }

  const updatedField = `${fieldContent.replace(/(?<=^.*?=).*/gm, '')}${newValue}`
  appendFile(
    reportPath,
    `       --------------------------------\n` +
      `            Campo editado: "${updatedField}"\n`
  )

  const updatedComp = replaceBlock(selectedComp, fieldContent, updatedField)
  const updatedFile = replaceBlock(fileContent, selectedComp, updatedComp)
  return stripTrailingBracket(updatedFile)
}

/**
 * Obtiene el archivo de reporte de la herramienta que procesa `filePath`.
 * @param {string} filePath
 * @returns {string}
 */
function getOutputReportPath(filePath) {
  const inputDirectory = path.dirname(filePath)
  const toolDirectory = ['testing', 'output'].includes(path.basename(inputDirectory).toLowerCase())
    ? path.dirname(inputDirectory)
    : inputDirectory
  return path.join(toolDirectory, 'output', 'reporte.txt')
}

/**
 * Modifica el valor de un campo cuando su contenido coincide al final de línea con `condition`.
 * @param {string} filePath
 * @param {string} condition
 * @param {string} fieldName
 * @param {string} componentName
 * @param {string} newValue
 * @returns {string | false}
 */
function changeFieldContent(
  filePath,
  condition,
  fieldName,
  componentName,
  newValue,
  reportPath = getOutputReportPath(filePath)
) {
  const fileContent = `${readFileAutoEncoding(filePath)}\n[`
  const conditionRegex = condition ? buildConditionRegExp(condition, true) : new RegExp('', 'gim')

  return updateFieldInComponent({
    condition: conditionRegex,
    fileContent,
    fieldName,
    componentName,
    newValue,
    reportPath,
  })
}

/**
 * Modifica el valor de un campo aceptando condiciones de texto o arreglo, estrictas u opcionales.
 * @param {string} filePath
 * @param {boolean} forceCondition
 * @param {string | string[]} condition
 * @param {string} fieldName
 * @param {string} componentName
 * @param {string} newValue
 * @returns {string | false}
 */
function specialChangeField(
  filePath,
  forceCondition,
  condition,
  fieldName,
  componentName,
  newValue,
  reportPath = getOutputReportPath(filePath)
) {
  if (typeof forceCondition !== 'boolean' && condition !== '') {
    console.log('Ingresa "true" si necesitas una condicion en el texto, "false" si no')
    return false
  }

  const type = getValueType(condition)
  if (condition !== '' && type === 'other') {
    console.log('Objeto desconocido')
    return false
  }

  const conditionRegex = condition === '' ? new RegExp('', 'gim') : buildConditionRegExp(condition, forceCondition)
  const fileContent = `${readFileAutoEncoding(filePath)}\n[`

  return updateFieldInComponent({
    condition: conditionRegex,
    fileContent,
    fieldName,
    componentName,
    newValue,
    reportPath,
  })
}

/**
 * Extrae los elementos de un campo lista (por defecto `Forma` -> `ListaCarpetas`).
 * Soporta tanto formato `[Componente.Campo]` como valores separados por `<BR>`.
 * @param {string} filePath
 * @param {string} [componentName='Forma']
 * @param {string} [fieldName='ListaCarpetas']
 * @returns {string[] | undefined}
 */
function extractListField(filePath, componentName = 'Forma', fieldName = 'ListaCarpetas') {
  const content = readFileAutoEncoding(filePath)
  const compRegex = new RegExp(`^\\[${escapeRegExp(componentName)}\\][^]*?(?=^\\[)`, 'gim')
  const compMatches = `${content}\n[`.match(compRegex)
  if (!compMatches) return undefined

  const fieldRegex = new RegExp(`^${escapeRegExp(fieldName)}=.*`, 'gim')
  const compText = compMatches.join('')
  if (!fieldRegex.test(compText)) return undefined

  const fieldValue = compText.match(fieldRegex).join('').replace(/.*=/g, '').trim()
  const subSectionName = `${componentName}.${fieldName}`
  const subSectionRegex = new RegExp(`^\\[${escapeRegExp(subSectionName)}\\]$`, 'gim')

  if (/\(lista\)$/i.test(fieldValue) && subSectionRegex.test(content)) {
    const subMatches = `${content}\n[`.match(new RegExp(`^\\[${escapeRegExp(subSectionName)}\\][^]*?(?=^\\[)`, 'gim'))
    return subMatches ? subMatches.join('').match(/(?<==)(?!\(fin\)).*/gi) || undefined : undefined
  }

  return fieldValue.split('<BR>')
}

/**
 * Clasifica un arreglo de líneas `Campo=Valor` en campos ya existentes o nuevos respecto a `text`.
 * @param {string[]} fields
 * @param {string} text
 * @returns {{ crashField: string[], newField: string[] }}
 */
function classifyNewOrExistingFields(fields, text) {
  const crashField = []
  const newField = []

  for (const fieldLine of fields) {
    const nameMatch = fieldLine.match(/^.*?(?==)/m)
    if (!nameMatch) continue

    const existsRegex = new RegExp(`^${escapeRegExp(nameMatch[0])}=`, 'm')
    if (existsRegex.test(text)) {
      crashField.push(fieldLine)
    } else {
      newField.push(fieldLine)
    }
  }

  return { crashField, newField }
}

/**
 * Verifica qué campos de `newFields` ya existen o son nuevos en el componente `componentName` de `filePath`.
 * @param {string | string[]} componentName
 * @param {string[]} newFields
 * @param {string} filePath
 */
function checkFieldsForComponent(componentName, newFields, filePath) {
  const name = Array.isArray(componentName) ? componentName.join('') : componentName
  const content = readFileAutoEncoding(filePath).replace(/^\n+/gm, '\n')
  const matches = extractComponentByName(content, name)

  if (!matches) return undefined
  const unique = uniqueArray(matches)
  if (unique.length === 0) return undefined

  return classifyNewOrExistingFields(newFields, unique[0])
}

/**
 * Convierte un valor con delimitadores `<BR>` en una sección `[Componente.Campo]` formato `(Lista)`.
 * @param {string} value
 * @param {RegExp} splitRegex
 * @returns {string}
 */
function convertBrStringToListSection(value, splitRegex) {
  const normalized = value.replace(/=/g, '<IGUAL>')
  return (
    normalized
      .split(splitRegex)
      .filter(Boolean)
      .reduce((prev, curr) => `${prev}=${curr}\n${curr}`, '(Inicio)')
      .replace(/$/, '=(Fin)') + '\n'
  )
}

/**
 * Convierte campos con `<BR>` en secciones `[Componente.Campo]` tipo `(Lista)` para los archivos indicados.
 * @param {{ files: string[], field: string[], rgx: RegExp[], outputDir: string }} options
 */
function convertBrFieldsToNewListVersion(options) {
  if (!options.outputDir) {
    throw new Error('Se requiere outputDir para conservar intactos los archivos de entrada.')
  }

  const fieldPairs = options.field.map((fieldName, idx) => ({
    fieldName,
    regex: options.rgx[idx],
  }))

  for (const sourcePath of options.files) {
    const outputPath = copyFileToDirectory(sourcePath, options.outputDir)
    console.log(sourcePath)
    const cleanText = stripIntelisisComments(readFileAutoEncoding(sourcePath))
    const parsedObj = mergeContinueFieldsInObject(parseIntelisisToObject(cleanText))

    for (const { fieldName, regex } of fieldPairs) {
      for (const compName of Object.keys(parsedObj)) {
        const value = parsedObj[compName][fieldName]
        if (!value || !regex.test(value)) continue

        const newListSection = `\n[${compName}.${fieldName}]\n${convertBrStringToListSection(value, regex)}`
        const updatedFileContent = changeFieldContent(
          outputPath,
          '',
          fieldName,
          compName,
          '(Lista)',
          path.join(options.outputDir, 'reporte.txt')
        )

        if (updatedFileContent !== false) {
          writeFile(outputPath, updatedFileContent)
          fs.appendFileSync(outputPath, newListSection)
        }
        break
      }
    }
  }
}

module.exports = {
  updateFieldInComponent,
  changeFieldContent,
  specialChangeField,
  extractListField,
  classifyNewOrExistingFields,
  checkFieldsForComponent,
  convertBrFieldsToNewListVersion,
}
