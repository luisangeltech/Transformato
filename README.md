# Limpiador Intelisis y SQL

Limpia comentarios SQL y normaliza espacios de componentes Intelisis.

## Tecnologías relevantes

- **Node.js `>=18`** (CommonJS, `node:fs`, `node:path`) y runner nativo **`node --test`**
- **JavaScript** y **SQL (T-SQL / Intelisis)**
- **Ramda `^0.26.1`**
- **iconv-lite `^0.5.2`** y **chardet `^0.8.0`** (detección y lectura de codificación)
- **Expresiones regulares** para limpieza de políticas, comentarios SQL y espacios

## Requisitos

- Node.js 18 o posterior.
- npm.

## Instalación y uso

```bash
git clone https://github.com/luisangeltech/Transformato.git
cd Transformato
npm install
npm start
```

También puedes ejecutar el comando con su nombre descriptivo:

`npm run limpiar:archivos`

Los archivos de entrada se encuentran en `src/LimpiadorIntelisisSQL/Testing/`. Los resultados se escriben en `src/LimpiadorIntelisisSQL/output/`; las entradas no se sobrescriben.

## Pruebas

```bash
npm test
```

Las pruebas usan archivos temporales y verifican que los ejemplos de entrada permanezcan intactos.

## Historia

Este repositorio conserva la historia original de **Transformato** y ahora incluye una versión ejecutable autónoma. Esta herramienta también forma parte de la [colección HerramientasIntelisis](https://github.com/luisangeltech/HerramientasIntelisis/tree/master/LimpiadorIntelisisSQL).
