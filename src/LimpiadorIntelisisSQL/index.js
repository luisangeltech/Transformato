const path = require('path')
const R = require('ramda')
const { readFileWithEncoding, writeFileWithEncoding } = require('../shared/files/encoding')
const { processDirectorySync } = require('../shared/files/batch')
const { INTELISIS_COMPONENT_EXTENSIONS, SQL_EXTENSIONS } = require('../shared/files/extensions')
const { runCli } = require('../shared/utils/cli')
const { cleanSqlCode } = require('../shared/sql/cleaner')
const { normalizeIntelisisWhitespace } = require('../shared/intelisis/formatter')

const DEFAULT_OUTPUT_DIR = path.join(__dirname, 'output')
const DEFAULT_INPUT_DIR = path.join(__dirname, 'Testing')
const ALLOWED_EXTENSIONS = [...SQL_EXTENSIONS, ...INTELISIS_COMPONENT_EXTENSIONS]

/**
 * Limpia políticas SQL, comentarios y normaliza espacios/cabeceras Intelisis.
 */
const cleanContent = R.pipe(
  text => cleanSqlCode(text, { cleanWhitespace: false }),
  normalizeIntelisisWhitespace
)

/**
 * Procesa un archivo según su extensión (`.sql` en `utf16le`, resto en `latin1`)
 * y guarda el resultado limpio en `outputDir`, sin modificar el archivo fuente.
 * @param {string} filePath
 * @param {{ outputDir?: string }} [options]
 * @returns {{ file: string, status: boolean }}
 */
function processFile(filePath, options = {}) {
  const { outputDir = DEFAULT_OUTPUT_DIR } = options
  const encoding = path.extname(filePath).toLowerCase() === '.sql' ? 'utf16le' : 'latin1'
  const fileName = path.basename(filePath)
  const targetPath = path.join(outputDir, fileName)
  if (path.resolve(filePath) === path.resolve(targetPath)) {
    throw new Error('El directorio de salida debe ser distinto al directorio de entrada.')
  }

  const original = readFileWithEncoding(filePath, encoding)
  const cleaned = cleanContent(original)
  writeFileWithEncoding(targetPath, cleaned, encoding)

  return {
    file: fileName,
    status: true,
  }
}

/**
 * Procesa todos los archivos de una carpeta filtrados por extensión.
 * @param {string[]} extensions
 * @param {string} dirPath
 * @param {{ outputDir?: string }} [options]
 * @returns {{ file: string, status: boolean }[]}
 */
function processDirectory(extensions, dirPath, options = {}) {
  return processDirectorySync(dirPath, extensions, filePath => processFile(filePath, options))
}

/**
 * Procesa una lista de nombres de archivo relativos a `rootDir`.
 * @param {string[]} fileNames
 * @param {string} rootDir
 * @param {{ outputDir?: string }} [options]
 * @returns {{ file: string, status: boolean }[]}
 */
function processFileList(fileNames, rootDir, options = {}) {
  return fileNames.map(fileName => processFile(path.join(rootDir, fileName), options))
}

if (require.main === module) {
  runCli(() => console.log(processDirectory(ALLOWED_EXTENSIONS, DEFAULT_INPUT_DIR)))
}

module.exports = {
  transformato: {
    processFile,
    processDirectory,
    processFileList,
  },
}
