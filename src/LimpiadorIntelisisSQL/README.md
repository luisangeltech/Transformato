# Limpieza de componentes Intelisis y SQL

Limpia scripts SQL eliminando políticas y comentarios configurados en el proyecto. También normaliza espacios y cabeceras de componentes Intelisis.

## Uso

Coloca archivos `.sql`, `.vis`, `.frm`, `.esp`, `.tbl`, `.rep` o `.dlg` en `LimpiadorIntelisisSQL/Testing/` y ejecuta desde la raíz:

```bash
npm run limpiar:archivos
```

El resultado se escribe en `LimpiadorIntelisisSQL/output/`, con codificación UTF-16LE para SQL y Latin-1 para los demás archivos. Los nombres de archivo se conservan y las entradas de `Testing/` no se modifican.
