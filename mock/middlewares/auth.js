const path = require('path')
const fs = require('fs')
const jwt = require('jsonwebtoken')

const JWT_SECRET = 'todos-mock-secret-key-2026'
const JWT_EXPIRES_IN = '24h'
const TOKEN_PREFIX = 'Bearer '
const DB_PATH = path.join(__dirname, '..', 'db.json')

const PUBLIC_PATHS = ['/api/login', '/api/register']

function readDb() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8')
  return JSON.parse(raw)
}

function findUserByCredentials(username, password) {
  const db = readDb()
  return db.users.find(u => u.username === username && u.password === password) || null
}

function createToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  )
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch {
    return null
  }
}

module.exports = (req, res, next) => {
  if (req.method === 'POST' && req.path === '/api/login') {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required'
      })
    }

    const user = findUserByCredentials(username, password)

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      })
    }

    const token = createToken(user)
    const { password: _, ...safeUser } = user

    return res.status(200).json({
      success: true,
      data: {
        user: safeUser,
        token
      },
      message: 'Authentication successful'
    })
  }

  const isPublic = PUBLIC_PATHS.some(p => req.path.startsWith(p))

  if (!isPublic && req.path.startsWith('/api/')) {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith(TOKEN_PREFIX)) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      })
    }

    const token = authHeader.slice(TOKEN_PREFIX.length)
    const decoded = verifyToken(token)

    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      })
    }

    req.user = decoded
  }

  next()
}
