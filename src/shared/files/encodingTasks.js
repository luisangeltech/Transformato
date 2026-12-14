const path = require('path')
const { getFilteredFiles } = require('./fileManager')
const { detectEncoding, convertFileEncoding } = require('./encoding')

/**
 * Copia una lista de archivos a `outputDir`, los convierte y muestra su codificación.
 * @param {string[]} sourcePaths
 * @param {string} targetEncoding
 * @param {string} outputDir
 * @returns {string[]} Rutas de los archivos convertidos.
 */
function convertFilesEncodingWithReport(sourcePaths, targetEncoding, outputDir) {
  if (!outputDir) {
    throw new Error('Se requiere outputDir para conservar intactos los archivos de entrada.')
  }

  console.log('\n------------------------------------------------\nAntes:')
  for (const filePath of sourcePaths) {
    console.log(filePath, '->', detectEncoding(filePath))
  }

  const outputPaths = sourcePaths.map(sourcePath => {
    const outputPath = path.join(outputDir, path.basename(sourcePath))
    convertFileEncoding(sourcePath, targetEncoding, outputPath)
    return outputPath
  })

  console.log('\n------------------------------------------------\nDespués:')
  for (const filePath of outputPaths) {
    console.log(filePath, '->', detectEncoding(filePath))
  }
  return outputPaths
}

/**
 * Convierte los archivos compatibles de un directorio a la codificación indicada.
 * @param {string} dirPath
 * @param {string[]} extensions
 * @param {string} targetEncoding
 * @param {string} [outputDir=directorio hermano llamado output]
 * @returns {Promise<string[]>} Rutas de los archivos convertidos.
 */
async function convertDirectoryEncoding(
  dirPath,
  extensions,
  targetEncoding,
  outputDir = path.join(path.dirname(dirPath), 'output')
) {
  const files = await getFilteredFiles(dirPath, extensions)
  return convertFilesEncodingWithReport(files, targetEncoding, outputDir)
}

/**
 * Muestra los archivos cuya codificación detectada difiere de la esperada.
 * @param {string} dirPath
 * @param {string[]} extensions
 * @param {string} expectedEncoding
 * @returns {Promise<string[]>}
 */
async function findFilesWithDifferentEncoding(dirPath, extensions, expectedEncoding) {
  const files = await getFilteredFiles(dirPath, extensions)
  console.log(`[${extensions.join(', ')}] Diferentes a ${expectedEncoding}:`)

  const mismatched = []
  for (const filePath of files) {
    const current = detectEncoding(filePath)
    if (current !== expectedEncoding) {
      console.log(filePath, `(${current})`)
      mismatched.push(filePath)
    }
  }
  return mismatched
}

module.exports = {
  convertFilesEncodingWithReport,
  convertDirectoryEncoding,
  findFilesWithDifferentEncoding,
}
