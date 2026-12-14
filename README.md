# Limpiador Intelisis y SQL

Limpia comentarios SQL y normaliza espacios de componentes Intelisis.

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
