const fs = require('fs')
const path = require('path')

const DATA_DIR = path.join(__dirname, '../../data')
const DB_FILE = path.join(DATA_DIR, 'db.json')

let db = {
  users: {},
  games: {},
  players: {},
  rounds: {},
  gameLevels: {},
  playerStats: {}
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
}

function loadDatabase() {
  ensureDataDir()
  
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf8')
      db = JSON.parse(data)
    } catch (error) {
      console.error('加载数据库失败:', error)
      saveDatabase()
    }
  } else {
    saveDatabase()
  }
  
  console.log('数据库初始化完成')
}

function saveDatabase() {
  ensureDataDir()
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8')
}

function initDatabase() {
  loadDatabase()
}

const dbOperations = {
  get(key) {
    return db[key] || {}
  },
  
  set(key, value) {
    db[key] = value
    saveDatabase()
  },
  
  getOne(key, id) {
    return db[key]?.[id] || null
  },
  
  setOne(key, id, value) {
    if (!db[key]) db[key] = {}
    db[key][id] = value
    saveDatabase()
  },
  
  deleteOne(key, id) {
    if (db[key] && db[key][id]) {
      delete db[key][id]
      saveDatabase()
    }
  },
  
  find(key, predicate) {
    const items = Object.values(db[key] || {})
    return items.find(predicate)
  },
  
  filter(key, predicate) {
    const items = Object.values(db[key] || {})
    return items.filter(predicate)
  },
  
  getAll(key) {
    return Object.values(db[key] || {})
  },
  
  transaction(operations) {
    try {
      operations()
      saveDatabase()
      return true
    } catch (error) {
      console.error('事务失败:', error)
      loadDatabase()
      return false
    }
  }
}

module.exports = { db: dbOperations, initDatabase }
