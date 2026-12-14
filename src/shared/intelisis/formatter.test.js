const assert = require('node:assert/strict')
const { test } = require('node:test')
const { formatIntelisisWithTabs, normalizeIntelisisWhitespace } = require('./formatter')

test('formatIntelisisWithTabs indenta campos y conserva cabeceras', () => {
  assert.equal(
    formatIntelisisWithTabs('Campo=Valor\n[Forma]\nNombre=Ventas'),
    '\tCampo=Valor\n[Forma]\n\tNombre=Ventas\n'
  )
})

test('normalizeIntelisisWhitespace normaliza espacios y separa componentes', () => {
  assert.equal(
    normalizeIntelisisWhitespace('[Forma]\n  Nombre   =   Ventas\n[Tabla]\nNombre=Articulo'),
    '\n[Forma]\nNombre = Ventas\n\n[Tabla]\nNombre=Articulo'
  )
})
