const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { test } = require('node:test')
const { transformato } = require('./index')

test('processFile limpia una copia y conserva el archivo de prueba', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'intelisis-cleaner-test-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const testDirectory = path.join(root, 'Testing')
  const outputDirectory = path.join(root, 'output')
  const sourcePath = path.join(testDirectory, 'Forma.frm')
  const sourceContent = '[Forma]\n  Nombre   =   Ventas'
  fs.mkdirSync(testDirectory)
  fs.writeFileSync(sourcePath, sourceContent, 'latin1')
  const originalBytes = fs.readFileSync(sourcePath)

  transformato.processFile(sourcePath, { outputDir: outputDirectory })

  const outputPath = path.join(outputDirectory, 'Forma.frm')
  assert.equal(fs.readFileSync(sourcePath).compare(originalBytes), 0)
  assert.notEqual(fs.readFileSync(outputPath, 'latin1'), sourceContent)
})

test('processFile impide usar Testing como directorio de salida', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'intelisis-cleaner-guard-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const sourcePath = path.join(root, 'Forma.frm')
  fs.writeFileSync(sourcePath, '[Forma]\nNombre=Ventas', 'latin1')

  assert.throws(
    () => transformato.processFile(sourcePath, { outputDir: root }),
    /distinto al directorio de entrada/
  )
})
