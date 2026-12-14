const fs = require('fs')
const path = require('path')
const chardet = require('chardet')
const iconvlite = require('iconv-lite')
const { ensureDirForFile } = require('./fileManager')

/**
 * Detecta la codificación original de un archivo.
 * @param {string} filePath - Ruta del archivo.
 * @returns {string} Nombre de la codificación detectada.
 */
function detectEncoding(filePath) {
  return chardet.detectFileSync(filePath)
}

/**
 * Lee y decodifica el contenido de un archivo usando la codificación indicada.
 * @param {string} filePath - Ruta del archivo.
 * @param {string} encoding - Codificación para decodificar (ej. 'latin1', 'utf-16le', 'ASCII').
 * @returns {string}
 */
function readFileWithEncoding(filePath, encoding) {
  return iconvlite.decode(fs.readFileSync(filePath), encoding)
}

/**
 * Detecta automáticamente la codificación de un archivo y devuelve su contenido decodificado.
 * @param {string} filePath - Ruta del archivo.
 * @returns {string}
 */
function readFileAutoEncoding(filePath) {
  const encoding = detectEncoding(filePath) || 'utf8'
  return readFileWithEncoding(filePath, encoding)
}

/**
 * Codifica un texto en la codificación indicada y lo escribe en disco.
 * @param {string} filePath - Ruta del archivo destino.
 * @param {string} content - Contenido de texto.
 * @param {string} [encoding='utf8'] - Codificación de salida.
 */
function writeFileWithEncoding(filePath, content, encoding = 'utf8') {
  let buffer = iconvlite.encode(content, encoding)
  const normalizedEncoding = encoding.toLowerCase().replace(/[-_]/g, '')
  const hasUtf16LeBom = buffer[0] === 0xff && buffer[1] === 0xfe
  if (normalizedEncoding === 'utf16le' && !hasUtf16LeBom) {
    buffer = Buffer.concat([Buffer.from([0xff, 0xfe]), buffer])
  }

  ensureDirForFile(filePath)
  fs.writeFileSync(filePath, buffer)
}

/**
 * Escribe una copia de un archivo en una codificación destino sin alterar la fuente.
 * @param {string} sourcePath - Ruta del archivo fuente.
 * @param {string} targetEncoding - Codificación destino.
 * @param {string} outputPath - Ruta de salida, distinta a la fuente.
 */
function convertFileEncoding(sourcePath, targetEncoding, outputPath) {
  if (!outputPath || path.resolve(sourcePath) === path.resolve(outputPath)) {
    throw new Error('Indica una ruta de salida distinta al archivo fuente.')
  }

  const content = readFileAutoEncoding(sourcePath)
  writeFileWithEncoding(outputPath, content, targetEncoding)
}

module.exports = {
  detectEncoding,
  readFileWithEncoding,
  readFileAutoEncoding,
  writeFileWithEncoding,
  convertFileEncoding,
}
