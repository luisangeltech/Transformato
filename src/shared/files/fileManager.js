const fs = require('fs')
const path = require('path')
const { promisify } = require('util')

const readdir = promisify(fs.readdir)
const stat = promisify(fs.stat)

/**
 * Verifica si una ruta existe y corresponde a un archivo.
 * @param {string} filePath
 * @returns {boolean}
 */
function fileExists(filePath) {
  try {
    return fs.statSync(filePath).isFile()
  } catch {
    return false
  }
}

/**
 * Verifica si una ruta existe y corresponde a un directorio.
 * @param {string} dirPath
 * @returns {boolean}
 */
function dirExists(dirPath) {
  try {
    return fs.statSync(dirPath).isDirectory()
  } catch {
    return false
  }
}

/**
 * Crea el directorio padre de una ruta si aún no existe.
 * @param {string} filePath
 */
function ensureDirForFile(filePath) {
  const dir = path.dirname(filePath)
  if (dir && dir !== '.' && !dirExists(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

/**
 * Normaliza el filtro de extensiones a un arreglo en minúsculas con punto inicial.
 * @param {string | string[] | undefined | null} extensions
 * @returns {string[] | null}
 */
function normalizeExtensions(extensions) {
  if (!extensions || (Array.isArray(extensions) && extensions.length === 0)) {
    return null
  }

  const list = Array.isArray(extensions) ? extensions : [extensions]
  return list.map(ext => (ext.startsWith('.') ? ext.toLowerCase() : `.${ext.toLowerCase()}`))
}

/**
 * Filtra una lista de rutas conservando solo archivos que coincidan con las extensiones indicadas.
 * @param {string[]} filePaths
 * @param {string | string[]} [extensions]
 * @returns {string[]}
 */
function filterFilesByExtension(filePaths, extensions) {
  const allowedExts = normalizeExtensions(extensions)

  return filePaths.filter(filePath => {
    if (!fileExists(filePath)) return false
    if (!allowedExts) return true
    return allowedExts.includes(path.extname(filePath).toLowerCase())
  })
}

/**
 * Obtiene de forma asíncrona los archivos de un directorio (no recursivo), filtrados por extensión.
 * @param {string} dirPath
 * @param {string | string[]} [extensions]
 * @returns {Promise<string[]>}
 */
async function getFilteredFiles(dirPath, extensions) {
  if (!dirExists(dirPath)) return []
  const entries = await readdir(dirPath)
  const resolved = entries.map(entry => path.resolve(dirPath, entry))
  return filterFilesByExtension(resolved, extensions)
}

/**
 * Obtiene de forma síncrona los archivos de un directorio (no recursivo), filtrados por extensión.
 * @param {string} dirPath
 * @param {string | string[]} [extensions]
 * @returns {string[]}
 */
function getFilteredFilesSync(dirPath, extensions) {
  if (!dirExists(dirPath)) return []
  const entries = fs.readdirSync(dirPath)
  const resolved = entries.map(entry => path.resolve(dirPath, entry))
  return filterFilesByExtension(resolved, extensions)
}

/**
 * Obtiene recursivamente todos los archivos dentro de un directorio y sus subdirectorios.
 * @param {string} dirPath
 * @returns {Promise<string[]>}
 */
async function getAllFilesRecursive(dirPath) {
  const entries = await readdir(dirPath)
  const nested = await Promise.all(
    entries.map(async entry => {
      const fullPath = path.resolve(dirPath, entry)
      return (await stat(fullPath)).isDirectory()
        ? getAllFilesRecursive(fullPath)
        : fullPath
    })
  )
  return nested.flat()
}

/**
 * Lee un archivo de forma síncrona.
 * @param {string} filePath
 * @returns {Buffer}
 */
function readFile(filePath) {
  return fs.readFileSync(filePath)
}

/**
 * Crea o sobrescribe un archivo de forma síncrona (creando carpetas padre si es necesario).
 * @param {string} filePath
 * @param {string | Buffer} content
 */
function writeFile(filePath, content) {
  ensureDirForFile(filePath)
  fs.writeFileSync(filePath, content)
}

/**
 * Copia un archivo a un directorio de resultados conservando su nombre.
 * Rechaza una ruta destino que coincida con el archivo fuente.
 * @param {string} sourcePath
 * @param {string} outputDir
 * @returns {string} Ruta del archivo copiado.
 */
function copyFileToDirectory(sourcePath, outputDir) {
  const outputPath = path.join(outputDir, path.basename(sourcePath))
  if (path.resolve(sourcePath) === path.resolve(outputPath)) {
    throw new Error('El directorio de salida debe ser distinto al directorio de entrada.')
  }

  ensureDirForFile(outputPath)
  fs.copyFileSync(sourcePath, outputPath)
  return outputPath
}

/**
 * Copia una colección de archivos a un directorio de resultados.
 * @param {string[]} sourcePaths
 * @param {string} outputDir
 * @returns {string[]} Rutas de los archivos copiados.
 */
function copyFilesToDirectory(sourcePaths, outputDir) {
  return sourcePaths.map(sourcePath => copyFileToDirectory(sourcePath, outputDir))
}

/**
 * Agrega contenido al final de un archivo (creándolo si no existe).
 * @param {string} filePath
 * @param {string} content
 */
function appendFile(filePath, content) {
  ensureDirForFile(filePath)
  fs.appendFileSync(filePath, content, { flag: 'as' })
}

/**
 * Elimina un archivo si su contenido (o el texto proporcionado) carece de caracteres de palabra.
 * @param {string} filePath
 * @param {string} [content]
 * @returns {boolean} `true` si el archivo fue eliminado.
 */
function deleteIfEmpty(filePath, content) {
  const textToCheck = content ?? fs.readFileSync(filePath).toString()
  if (!/\w+/.test(textToCheck)) {
    fs.unlinkSync(filePath)
    return true
  }
  return false
}

/**
 * Obtiene únicamente el nombre del archivo sin la ruta de directorios.
 * @param {string} filePath
 * @returns {string}
 */
function getFileName(filePath) {
  return path.basename(filePath)
}

module.exports = {
  fileExists,
  dirExists,
  ensureDirForFile,
  filterFilesByExtension,
  getFilteredFiles,
  getFilteredFilesSync,
  getAllFilesRecursive,
  readFile,
  writeFile,
  copyFileToDirectory,
  copyFilesToDirectory,
  appendFile,
  deleteIfEmpty,
  getFileName,
}
