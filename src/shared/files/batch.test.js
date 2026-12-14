const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { test } = require('node:test')
const { copyFileToDirectory, getFilteredFilesSync } = require('./fileManager')
const { processDirectory, processDirectorySync } = require('./batch')

function createTempDirectory() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'herramientas-intelisis-'))
}

test('getFilteredFilesSync filtra extensiones sin distinguir mayúsculas', t => {
  const directory = createTempDirectory()
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }))

  const formPath = path.join(directory, 'Forma.FRM')
  const sqlPath = path.join(directory, 'consulta.sql')
  fs.writeFileSync(formPath, '[Forma]')
  fs.writeFileSync(sqlPath, 'SELECT 1')

  assert.deepEqual(getFilteredFilesSync(directory, 'frm'), [formPath])
})

test('processDirectory espera cada tarea y devuelve sus resultados', async t => {
  const directory = createTempDirectory()
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }))
  fs.writeFileSync(path.join(directory, 'uno.frm'), '')
  fs.writeFileSync(path.join(directory, 'dos.frm'), '')

  const results = await processDirectory(directory, ['.frm'], async filePath => {
    await Promise.resolve()
    return path.basename(filePath)
  })

  assert.deepEqual(results.sort(), ['dos.frm', 'uno.frm'])
})

test('processDirectorySync transforma los archivos compatibles', t => {
  const directory = createTempDirectory()
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }))
  fs.writeFileSync(path.join(directory, 'forma.frm'), 'contenido')
  fs.writeFileSync(path.join(directory, 'consulta.sql'), 'SELECT 1')

  const results = processDirectorySync(directory, '.frm', filePath => path.basename(filePath))

  assert.deepEqual(results, ['forma.frm'])
})

test('copyFileToDirectory conserva el original y copia el mismo nombre a output', t => {
  const directory = createTempDirectory()
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }))
  const testDirectory = path.join(directory, 'Testing')
  const sourcePath = path.join(testDirectory, 'Forma.frm')
  const sourceContent = '[Forma]\nNombre=Ventas'
  fs.mkdirSync(testDirectory)
  fs.writeFileSync(sourcePath, sourceContent)

  const outputPath = copyFileToDirectory(sourcePath, path.join(directory, 'output'))

  assert.equal(path.basename(outputPath), 'Forma.frm')
  assert.equal(fs.readFileSync(sourcePath, 'utf8'), sourceContent)
  assert.equal(fs.readFileSync(outputPath, 'utf8'), sourceContent)
})
