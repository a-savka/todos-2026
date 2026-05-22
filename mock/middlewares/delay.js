const MIN_DELAY = 200
const MAX_DELAY = 1000

module.exports = (_req, _res, next) => {
  const delay = Math.floor(Math.random() * (MAX_DELAY - MIN_DELAY + 1)) + MIN_DELAY
  setTimeout(next, delay)
}
