const assert = require('node:assert/strict')
const { test } = require('node:test')
const { mergeContinueFieldsInObject, parseIntelisisToObject } = require('./parser')

test('parseIntelisisToObject separa componentes y conserva sus campos', () => {
  const content = '[Forma]\nNombre=Ventas\nActivo=S\n[Tabla]\nNombre=Articulo'

  assert.deepEqual(parseIntelisisToObject(content), {
    Forma: { Nombre: 'Ventas', Activo: 'S' },
    Tabla: { Nombre: 'Articulo' },
  })
})

test('mergeContinueFieldsInObject une campos consecutivos y quita los auxiliares', () => {
  const parsed = {
    Forma: {
      SQL: 'SELECT<CONTINUA>',
      SQL002: '<CONTINUA>1',
      Nombre: 'Ventas',
    },
  }

  assert.deepEqual(mergeContinueFieldsInObject(parsed), {
    Forma: { SQL: 'SELECT1', Nombre: 'Ventas' },
  })
})
