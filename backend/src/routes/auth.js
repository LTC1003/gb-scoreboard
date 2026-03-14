const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const { db } = require('../database/init')

router.post('/login', (req, res) => {
  const { openid, nickname, avatar } = req.body
  
  let user = db.find('users', u => u.openid === openid)
  
  if (!user) {
    const userId = uuidv4()
    user = {
      id: userId,
      openid,
      nickname: nickname || '玩家',
      avatar: avatar || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    db.setOne('users', userId, user)
  } else {
    if (nickname || avatar) {
      user.nickname = nickname || user.nickname
      user.avatar = avatar || user.avatar
      user.updatedAt = new Date().toISOString()
      db.setOne('users', user.id, user)
    }
  }
  
  res.json({
    success: true,
    data: {
      userId: user.id,
      nickname: user.nickname,
      avatar: user.avatar
    }
  })
})

router.get('/profile/:userId', (req, res) => {
  const { userId } = req.params
  
  const user = db.getOne('users', userId)
  
  if (!user) {
    return res.status(404).json({ error: '用户不存在' })
  }
  
  const games = db.filter('games', g => g.userId === userId && g.status === 'ended')
  
  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        nickname: user.nickname,
        avatar: user.avatar,
        createdAt: user.createdAt
      },
      stats: {
        totalGames: games.length
      }
    }
  })
})

router.put('/profile/:userId', (req, res) => {
  const { userId } = req.params
  const { nickname, avatar } = req.body
  
  const user = db.getOne('users', userId)
  if (user) {
    user.nickname = nickname || user.nickname
    user.avatar = avatar || user.avatar
    user.updatedAt = new Date().toISOString()
    db.setOne('users', userId, user)
  }
  
  res.json({
    success: true,
    message: '更新成功'
  })
})

module.exports = router
