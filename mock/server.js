const path = require('path')
const jsonServer = require('json-server')

const server = jsonServer.create()
const dbPath = path.join(__dirname, 'db.json')
const router = jsonServer.router(dbPath)
const middlewares = jsonServer.defaults({
  noCors: false,
  static: path.join(__dirname, 'public')
})

const authMiddleware = require('./middlewares/auth')
const delayMiddleware = require('./middlewares/delay')
const errorSimulator = require('./middlewares/errorSimulator')

function rewriteApiPrefix(req, _res, next) {
  if (req.url.startsWith('/api/')) {
    req.url = req.url.slice(4)
  } else if (req.url === '/api') {
    req.url = '/'
  }
  next()
}

server.use(middlewares)
server.use(jsonServer.bodyParser)

server.use(authMiddleware)

server.use(rewriteApiPrefix)
server.use(errorSimulator)
server.use(delayMiddleware)

server.use(router)

const PORT = process.env.MOCK_PORT || 3001

server.listen(PORT, () => {
  console.log(`🚀 Mock server running on http://localhost:${PORT}`)
  console.log(`📦 API base URL: http://localhost:${PORT}/api`)
  console.log(`⏱  Network delay: 200–1000ms`)
})
