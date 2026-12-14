const { pickTruthy } = require('../utils/collections')

const SQL_REF_PATTERNS = {
  clauseSQL: /(?<=(<br>[^]*?|))(?<=\b((EnviarCorreo|Procesar|Ejecutar|)SQL(|MemoEnLista|Local|Espejo|EnLista|Animado))\b(|\s+)\()[^]*?(|((?=\()[^]*?\)[^]*?)+)(?=\))(?=[^]*?<br>|\))/gi,
  functions: /\bfn\w+(|[áñíóú]\w+)+(|(\.\w+(|[áñíóú]\w+))+)\b(?=(\s+|)\([^\(\)]*?\))/gi,
  tables: /(?<=(from|JOIN)(\s+|)(<BR>(?!(Eliminar))|)(\s+|)((\w+([áñíóú]\w+|)+((\.\w+([áñíóú]\w+|))+|)(\s+\w+([\(áñíóú]\w+(\)|)|)+((\.\w+(|[áñíóú]\w+))+|)|),(\s+|))|)*)(?!(dbo(\.|)|)fn)\w+([áñíóú]\w+|)+((\.\w+(|[áñíóú]\w+))+|)((?=[^]*?(INNER|LEFT|UNION||RIGHT|WHERE|ORDER|ON))|)/gi,
  spPatterns: [
    /\w+(|[áñíóú]\w+)+(|(\.\w+(|[áñíóú]\w+))+)(?<!(\bfrom\b(\s+|)\w+|=(\s+|)\w+(|(\.\w+)+)|and(\s+|)(\W|)\w+))(?<!(?:((?<!\w)\d|\bEs\b|\bSelect\b|\bwhere\b|\bentonces\b|\bon\b|\bFormula\b|\bLIKE\b|\bWHEN\b|\bAS\b|\bcanales\b|\bif\b|\bBETWEEN\b|\bInfo\.Acreditado\b|\band\b|\bnull\b|then|else)))(?=(|\s+|(?:(|\s+)<TAB>(|\s+))*|(?:(|\s+)<BR>(|\s+)(|(?:(|\s+)<TAB>(|\s+))*)))((<T>\w+<T>)|(|<T>)\{[^]*?\}(<T>|)(?:(|\s+),(|\s+)((|\s+)<BR>(|\s+)(?:(|\s+)<TAB>(|\s+))*|)((<T>|)(\{|)[^]*?(\}|<T>|.*?<BR>)(<T>|)|\w+)|)*))/gi,
    /((?<=(?:\bEXEC(UTE|)\b(|\s+))))\w+(|[áñíóú]\w+)+(|(\.\w+(|[áñíóú]\w+))+)|(?<=<T>(|\s+)(Exec\s+|))\w+(|[áñíóú]\w+)+(|(\.\w+(|[áñíóú]\w+))+)(?=(\s+|):\w+((,(|\s+):\w+)+|)(|\s+)<T>)/gi,
    /(?<=<T>(|\s+))\bSP\w+(|[áñíóú]\w+)+(|(\.\w+(|[áñíóú]\w+))+)(?=(|\s+)<T>)/gi,
  ],
}

/**
 * Extrae todas las coincidencias de una o más expresiones regulares unidas por coma.
 * @param {string} text
 * @param {RegExp | RegExp[]} patterns
 * @returns {string | undefined}
 */
function extractJoinedMatches(text, patterns) {
  const list = Array.isArray(patterns) ? patterns : [patterns]
  const results = []

  for (const pattern of list) {
    const matches = text.match(pattern)
    if (matches && matches.length > 0) {
      results.push(...matches)
    }
  }

  return results.length > 0 ? results.join(',') : undefined
}

/**
 * Extrae el contenido dentro de llamadas SQL de Intelisis (`EjecutarSQL(...)`, `SQL(...)`, etc.).
 * @param {string} text
 * @returns {string}
 */
function extractSqlClause(text) {
  return extractJoinedMatches(text, SQL_REF_PATTERNS.clauseSQL) || text
}

/**
 * Extrae referencias a funciones (`fn`), procedimientos almacenados (`sp`) y tablas (`tb`) desde un texto SQL/Intelisis.
 * @param {string} text
 * @returns {{ fn?: string, sp?: string, tb?: string } | undefined}
 */
function extractSqlReferences(text) {
  const clauseText = extractSqlClause(text)

  const refs = pickTruthy({
    fn: extractJoinedMatches(clauseText, SQL_REF_PATTERNS.functions),
    sp: extractJoinedMatches(clauseText, SQL_REF_PATTERNS.spPatterns),
    tb: extractJoinedMatches(clauseText, SQL_REF_PATTERNS.tables),
  })

  return Object.keys(refs).length > 0 ? refs : undefined
}

module.exports = {
  extractSqlClause,
  extractSqlReferences,
}
