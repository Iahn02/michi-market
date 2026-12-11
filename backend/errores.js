// Error con código HTTP: el manejador de errores lo responde como { error }
class ErrorHttp extends Error {
  constructor (status, message) {
    super(message)
    this.status = status
  }
}

module.exports = { ErrorHttp }
