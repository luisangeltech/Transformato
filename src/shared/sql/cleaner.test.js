const assert = require('node:assert/strict')
const { test } = require('node:test')
const { cleanSqlCode, removeSqlComments, removeWithNoLock } = require('./cleaner')

test('removeWithNoLock elimina las sugerencias NOLOCK y ROWLOCK', () => {
  assert.equal(
    removeWithNoLock('FROM Articulo WITH (NOLOCK) WHERE Activo=1'),
    'FROM Articulo WHERE Activo=1'
  )
  assert.equal(removeWithNoLock('FROM Articulo WITH (ROWLOCK)'), 'FROM Articulo ')
})

test('removeSqlComments elimina comentarios de línea y de bloque', () => {
  assert.equal(
    removeSqlComments('SELECT 1 -- nota\n/* comentario */ SELECT 2'),
    'SELECT 1 \n SELECT 2'
  )
})

test('cleanSqlCode puede normalizar espacios después de limpiar SQL', () => {
  const sql = 'SET ANSI_NULLS ON\nSELECT * FROM dbo.Tabla WITH (NOLOCK); -- nota\nGO'

  assert.equal(cleanSqlCode(sql, { cleanWhitespace: true }), 'SELECT * FROM dbo.Tabla ;')
})
