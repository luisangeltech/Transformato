const { getFilteredFiles, getFilteredFilesSync } = require('./fileManager')

/**
 * Ejecuta una tarea secuencial para cada archivo compatible de un directorio.
 * @param {string} dirPath
 * @param {string | string[]} extensions
 * @param {(filePath: string) => unknown | Promise<unknown>} processFile
 * @returns {Promise<unknown[]>}
 */
async function processDirectory(dirPath, extensions, processFile) {
  const files = await getFilteredFiles(dirPath, extensions)
  const results = []

  for (const filePath of files) {
    results.push(await processFile(filePath))
  }

  return results
}

/**
 * Ejecuta una tarea síncrona para cada archivo compatible de un directorio.
 * @param {string} dirPath
 * @param {string | string[]} extensions
 * @param {(filePath: string) => unknown} processFile
 * @returns {unknown[]}
 */
function processDirectorySync(dirPath, extensions, processFile) {
  return getFilteredFilesSync(dirPath, extensions).map(filePath => processFile(filePath))
}

module.exports = {
  processDirectory,
  processDirectorySync,
}
