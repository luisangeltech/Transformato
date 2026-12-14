/**
 * Campos donde Intelisis suele dividir contenido largo mediante sufijos numéricos y `<CONTINUA>`.
 */
const CAMPOS_CONSECUTIVOS = [
  'SQL',
  'Expresion',
  'AyudaExpresionesForma',
  'Formula',
  'FormulaSQL',
  'ExpresionesAlMostrar',
  'AntesExpresiones',
  'ExpresionesAntes',
  'ExpresionesAlCerrar',
  'Comentarios',
  'FormaPreiva',
  'FiltroGeneral',
  'FiltroAbierto',
  'Totalizadores1',
  'ActivoCondicion',
  'EjecucionCondicion',
  'CondicionEdicion',
  'CondicionDespliege',
  'ValorRefrescar',
  'ValorPorOmision',
  'Visible',
  'Expresiones',
  'ExpAntesRefrescar',
  'Totalizadores',
  'ValidacionMensajeError',
  'ValidacionCondicion',
  'VisibleCondicion',
  'CondicionVisible',
  'AlCambiar',
  'ListaParametros1',
  'SQL.Cambios',
  'AyudaOpcionesArticulo',
  'Singular',
  'Vista',
]

/** Campos relevantes para extracción de listas en formularios (.frm). */
const CAMPOS_FRM = [
  'Clave',
  'CamposProrrateo',
  'ExcelColumnas',
  'ListaCarpetas',
  'MovimientosValidos',
  'PlantillasExcepciones',
  'ResumenCampos',
  'MenuPrincipal',
  'Modulos',
  'ListaAcciones',
  'LlaveMaestra',
  'LlaveLocal',
  'ListaOrden',
  'FiltroListaEstatus',
  'ListaAccionesBB',
  'ListaCamposAValidar',
  'ListaEnCaptura',
]

/** Campos relevantes para extracción de listas en tablas (.tbl). */
const CAMPOS_TBL = [
  'Modulos',
  'ValidacionTablas',
  'LlaveLocal',
  'CamposBusquedaRapida',
  'ListaCampos',
  'SQL',
  'ListaRelaciones',
  'LlavePrimaria',
  'LlaveRemota',
  'ListaOpciones',
  'ListaRefrescar',
  'ListaRefrescarCondiciones',
]

/** Campos relevantes para extracción de listas en vistas (.vis) y reportes (.rep). */
const CAMPOS_VIS_Y_REP = [
  'Modulos',
  'CamposPropiedades',
  'ListaCalculados',
  'ListaTablas',
  'LlaveLocal',
  'CamposBusquedaRapida',
  'ListaCampos',
  'SQL',
  'ListaRelaciones',
  'LlavePrimaria',
  'LlaveRemota',
  'ListaOpciones',
  'ListaRefrescar',
  'ListaRefrescarCondiciones',
]

module.exports = {
  CAMPOS_CONSECUTIVOS,
  CAMPOS_FRM,
  CAMPOS_TBL,
  CAMPOS_VIS_Y_REP,
}
