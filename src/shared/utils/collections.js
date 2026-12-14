/**
 * Elimina elementos duplicados de un arreglo (soporta primitivos y objetos planos).
 * @template T
 * @param {T[]} array
 * @returns {T[]}
 */
function uniqueArray(array) {
  const seen = new Set()
  return array.filter(item => {
    const key = typeof item === 'object' && item !== null ? JSON.stringify(item) : item
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/**
 * Retorna los valores que aparecen más de una vez en un arreglo.
 * @template T
 * @param {T[]} array
 * @returns {T[]}
 */
function findDuplicates(array) {
  const counts = new Map()
  for (const item of array) {
    counts.set(item, (counts.get(item) || 0) + 1)
  }

  const duplicates = []
  for (const [item, count] of counts.entries()) {
    if (count > 1) duplicates.push(item)
  }
  return duplicates
}

/**
 * Retorna una copia del objeto conservando únicamente las propiedades con valor truthy.
 * @param {Record<string, unknown>} obj
 * @returns {Record<string, unknown>}
 */
function pickTruthy(obj) {
  const result = {}
  for (const [key, value] of Object.entries(obj)) {
    if (value) result[key] = value
  }
  return result
}

/**
 * Verifica si un valor es un objeto plano.
 * @param {unknown} value
 * @returns {boolean}
 */
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Verifica si un objeto no tiene propiedades propias.
 * @param {Record<string, unknown>} obj
 * @returns {boolean}
 */
function isEmptyObject(obj) {
  return isPlainObject(obj) && Object.keys(obj).length === 0
}

/**
 * Elimina del objeto las propiedades cuyo valor sea un objeto vacío `{}`.
 * @param {Record<string, Record<string, unknown>>} obj
 * @returns {Record<string, Record<string, unknown>>}
 */
function removeEmptyObjects(obj) {
  for (const key of Object.keys(obj)) {
    if (isEmptyObject(obj[key])) {
      delete obj[key]
    }
  }
  return obj
}

/**
 * Combina dos mapas de componentes `{ [componente]: { [campo]: valor } }`,
 * donde las propiedades de `overrideObj` sobrescriben a las de `baseObj`.
 * @param {Record<string, Record<string, unknown>>} baseObj
 * @param {Record<string, Record<string, unknown>>} overrideObj
 * @returns {Record<string, Record<string, unknown>>}
 */
function mergeObjects(baseObj, overrideObj) {
  const merged = {}

  for (const [key, fields] of Object.entries(baseObj)) {
    merged[key] = { ...fields }
  }

  for (const [key, fields] of Object.entries(overrideObj)) {
    merged[key] = { ...(merged[key] || {}), ...fields }
  }

  return merged
}

/**
 * Convierte recursivamente un objeto o arreglo anidado a una representación en texto plano.
 * @param {unknown} value
 * @returns {string}
 */
function deepObjectToText(value) {
  if (Array.isArray(value)) {
    return value.map(item => deepObjectToText(item)).join('\n')
  }

  if (isPlainObject(value)) {
    return Object.entries(value)
      .map(([key, val]) => `${key}\n${deepObjectToText(val)}`)
      .join('\n')
  }

  return String(value ?? '')
}

module.exports = {
  uniqueArray,
  findDuplicates,
  pickTruthy,
  isPlainObject,
  isEmptyObject,
  removeEmptyObjects,
  mergeObjects,
  deepObjectToText,
}
