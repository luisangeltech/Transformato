/**
 * Ejecuta la función principal de un comando y centraliza el manejo de errores.
 * @param {() => unknown | Promise<unknown>} task
 */
function runCli(task) {
  Promise.resolve()
    .then(task)
    .catch(error => {
      console.error(error)
      process.exitCode = 1
    })
}

module.exports = { runCli }
