const express = require('express')
const cors = require('cors')
const { initDatabase } = require('./database/init')
const authRoutes = require('./routes/auth')
const gameRoutes = require('./routes/game')
const statsRoutes = require('./routes/stats')

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

initDatabase()

app.use('/api/auth', authRoutes)
app.use('/api/game', gameRoutes)
app.use('/api/stats', statsRoutes)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ 
    error: '服务器内部错误',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  })
})

app.listen(PORT, () => {
  console.log(`掼蛋积分器后端服务运行在 http://localhost:${PORT}`)
})

module.exports = app
