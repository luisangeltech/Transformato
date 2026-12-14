const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { test } = require('node:test')
const { convertFileEncoding, detectEncoding } = require('./encoding')
const { convertFilesEncodingWithReport } = require('./encodingTasks')

test('convertFilesEncodingWithReport convierte una copia y conserva el archivo de prueba', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'intelisis-encoding-test-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const testDirectory = path.join(root, 'Testing')
  const outputDirectory = path.join(root, 'output')
  const sourcePath = path.join(testDirectory, 'Consulta.sql')
  const sourceContent = 'SELECT 1'
  fs.mkdirSync(testDirectory)
  fs.writeFileSync(sourcePath, sourceContent, 'utf8')
  const originalBytes = fs.readFileSync(sourcePath)
  const originalLog = console.log
  console.log = () => {}

  try {
    const [outputPath] = convertFilesEncodingWithReport([sourcePath], 'utf16le', outputDirectory)
    assert.equal(fs.readFileSync(sourcePath).compare(originalBytes), 0)
    assert.equal(fs.readFileSync(outputPath, 'utf16le').replace(/^\uFEFF/, ''), sourceContent)
    assert.equal(detectEncoding(outputPath), 'UTF-16LE')
  } finally {
    console.log = originalLog
  }
})

test('convertFileEncoding rechaza escribir sobre el archivo fuente', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'intelisis-encoding-guard-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const sourcePath = path.join(root, 'Consulta.sql')
  fs.writeFileSync(sourcePath, 'SELECT 1')
  const originalBytes = fs.readFileSync(sourcePath)

  assert.throws(() => convertFileEncoding(sourcePath, 'utf16le', sourcePath), /distinta al archivo fuente/)
  assert.equal(fs.readFileSync(sourcePath).compare(originalBytes), 0)
})
