const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { test } = require('node:test')
const { convertBrFieldsToNewListVersion } = require('./fields')

test('convertBrFieldsToNewListVersion escribe el resultado sin modificar la entrada', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'intelisis-list-test-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const testDirectory = path.join(root, 'Testing')
  const outputDirectory = path.join(root, 'output')
  const sourcePath = path.join(testDirectory, 'Vista.vis')
  const sourceContent = '[Vista]\nListaCampos=Uno<BR>Dos'
  fs.mkdirSync(testDirectory)
  fs.writeFileSync(sourcePath, sourceContent)

  const originalLog = console.log
  console.log = () => {}
  try {
    convertBrFieldsToNewListVersion({
      files: [sourcePath],
      outputDir: outputDirectory,
      field: ['ListaCampos'],
      rgx: [/<BR>/gi],
    })
  } finally {
    console.log = originalLog
  }

  const outputPath = path.join(outputDirectory, 'Vista.vis')
  assert.equal(fs.readFileSync(sourcePath, 'utf8'), sourceContent)
  assert.match(fs.readFileSync(outputPath, 'utf8'), /ListaCampos=\(Lista\)/)
  assert.match(fs.readFileSync(outputPath, 'utf8'), /\[Vista\.ListaCampos\]/)
})
