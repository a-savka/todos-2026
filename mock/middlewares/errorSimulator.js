const ERROR_RATE = 0.0

const ERROR_STATUSES = [400, 500, 503]

module.exports = (_req, res, next) => {
  if (Math.random() < ERROR_RATE) {
    const status = ERROR_STATUSES[Math.floor(Math.random() * ERROR_STATUSES.length)]
    const messages = {
      400: 'Bad request — please check your input',
      500: 'Internal server error — something went wrong',
      503: 'Service temporarily unavailable — try again later'
    }
    return res.status(status).json({
      success: false,
      message: messages[status] || 'Unknown error',
      status
    })
  }
  next()
}
