const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const { db } = require('../database/init')
const { calculateUpgrade, applyLevelUpgrade } = require('../utils/calculator')

router.post('/create', (req, res) => {
  const { userId, mode, players } = req.body
  
  const gameId = uuidv4()
  const now = new Date().toISOString()
  
  const game = {
    id: gameId,
    userId,
    mode: mode || 'standard4',
    status: 'playing',
    winner: null,
    startTime: now,
    endTime: null,
    createdAt: now,
    updatedAt: now
  }
  
  db.setOne('games', gameId, game)
  
  db.setOne('gameLevels', gameId, {
    gameId,
    redLevel: '2',
    blueLevel: '2',
    updatedAt: now
  })
  
  players.forEach((player, index) => {
    const playerKey = `${gameId}_${index + 1}`
    db.setOne('players', playerKey, {
      gameId,
      playerId: index + 1,
      name: player.name,
      team: player.team,
      createdAt: now
    })
  })
  
  const fullGame = getGameById(gameId)
  
  res.json({
    success: true,
    data: fullGame
  })
})

router.get('/current/:userId', (req, res) => {
  const { userId } = req.params
  
  const games = db.filter('games', g => g.userId === userId && g.status === 'playing')
  const game = games.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]
  
  if (!game) {
    return res.json({
      success: true,
      data: null
    })
  }
  
  const fullGame = getGameById(game.id)
  
  res.json({
    success: true,
    data: fullGame
  })
})

router.post('/round', (req, res) => {
  const { gameId, rankings, tribute } = req.body
  
  const game = getGameById(gameId)
  if (!game) {
    return res.status(404).json({ error: '游戏不存在' })
  }
  
  const result = calculateUpgrade(game.players, rankings)
  
  const levels = db.getOne('gameLevels', gameId)
  const currentRedLevel = levels?.redLevel || '2'
  const currentBlueLevel = levels?.blueLevel || '2'
  
  const newRedLevel = applyLevelUpgrade(currentRedLevel, result.redUpgrade)
  const newBlueLevel = applyLevelUpgrade(currentBlueLevel, result.blueUpgrade)
  
  const roundNum = game.rounds.length + 1
  const rankingText = rankings.map(id => {
    const player = game.players.find(p => p.id === id)
    return player ? player.name : ''
  }).join(' → ')
  
  const resultTypeTexts = {
    'doubleUp': '双上（升3级）',
    'oneThree': '1、3名同队（升2级）',
    'oneFour': '1、4名同队（升1级）'
  }
  
  let winningTeam = 'none'
  if (result.redUpgrade > 0) winningTeam = 'red'
  else if (result.blueUpgrade > 0) winningTeam = 'blue'
  
  const now = new Date().toISOString()
  const roundKey = `${gameId}_${roundNum}`
  
  db.setOne('rounds', roundKey, {
    gameId,
    roundNum,
    rankings: JSON.stringify(rankings),
    rankingText,
    redUpgrade: result.redUpgrade,
    blueUpgrade: result.blueUpgrade,
    redLevelBefore: currentRedLevel,
    blueLevelBefore: currentBlueLevel,
    redLevelAfter: newRedLevel,
    blueLevelAfter: newBlueLevel,
    winningTeam,
    resultText: resultTypeTexts[result.resultType],
    tribute: tribute ? JSON.stringify(tribute) : null,
    createdAt: now
  })
  
  db.setOne('gameLevels', gameId, {
    gameId,
    redLevel: newRedLevel,
    blueLevel: newBlueLevel,
    updatedAt: now
  })
  
  let gameEnded = false
  let winner = null
  
  if (newRedLevel === '过A' || (newRedLevel === 'A' && newBlueLevel !== 'A')) {
    gameEnded = true
    winner = 'red'
  } else if (newBlueLevel === '过A' || (newBlueLevel === 'A' && newRedLevel !== 'A')) {
    gameEnded = true
    winner = 'blue'
  }
  
  if (gameEnded) {
    const gameData = db.getOne('games', gameId)
    gameData.status = 'ended'
    gameData.winner = winner
    gameData.endTime = now
    gameData.updatedAt = now
    db.setOne('games', gameId, gameData)
  }
  
  const updatedGame = getGameById(gameId)
  
  res.json({
    success: true,
    data: updatedGame
  })
})

router.post('/undo/:gameId', (req, res) => {
  const { gameId } = req.params
  
  const game = getGameById(gameId)
  if (!game) {
    return res.status(404).json({ error: '游戏不存在' })
  }
  
  if (game.rounds.length === 0) {
    return res.status(400).json({ error: '没有可撤销的记录' })
  }
  
  const lastRoundNum = game.rounds.length
  const roundKey = `${gameId}_${lastRoundNum}`
  db.deleteOne('rounds', roundKey)
  
  let redLevel = '2'
  let blueLevel = '2'
  
  const allRounds = db.filter('rounds', r => r.gameId === gameId)
  allRounds.sort((a, b) => a.roundNum - b.roundNum)
  
  allRounds.forEach(round => {
    redLevel = applyLevelUpgrade(redLevel, round.redUpgrade)
    blueLevel = applyLevelUpgrade(blueLevel, round.blueUpgrade)
  })
  
  const now = new Date().toISOString()
  db.setOne('gameLevels', gameId, {
    gameId,
    redLevel,
    blueLevel,
    updatedAt: now
  })
  
  const gameData = db.getOne('games', gameId)
  gameData.status = 'playing'
  gameData.winner = null
  gameData.endTime = null
  gameData.updatedAt = now
  db.setOne('games', gameId, gameData)
  
  const updatedGame = getGameById(gameId)
  
  res.json({
    success: true,
    data: updatedGame
  })
})

router.post('/end/:gameId', (req, res) => {
  const { gameId } = req.params
  
  const game = getGameById(gameId)
  if (!game) {
    return res.status(404).json({ error: '游戏不存在' })
  }
  
  const gameData = db.getOne('games', gameId)
  const now = new Date().toISOString()
  gameData.status = 'ended'
  gameData.endTime = now
  gameData.updatedAt = now
  db.setOne('games', gameId, gameData)
  
  res.json({
    success: true,
    message: '游戏已结束'
  })
})

router.delete('/:gameId', (req, res) => {
  const { gameId } = req.params
  
  db.deleteOne('games', gameId)
  db.deleteOne('gameLevels', gameId)
  
  const players = db.filter('players', p => p.gameId === gameId)
  players.forEach(p => db.deleteOne('players', `${gameId}_${p.playerId}`))
  
  const rounds = db.filter('rounds', r => r.gameId === gameId)
  rounds.forEach(r => db.deleteOne('rounds', `${gameId}_${r.roundNum}`))
  
  res.json({
    success: true,
    message: '游戏已删除'
  })
})

router.get('/history/:userId', (req, res) => {
  const { userId } = req.params
  const { mode, limit = 20, offset = 0 } = req.query
  
  let games = db.filter('games', g => g.userId === userId && g.status === 'ended')
  
  if (mode) {
    games = games.filter(g => g.mode === mode)
  }
  
  games.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  games = games.slice(Number(offset), Number(offset) + Number(limit))
  
  const fullGames = games.map(game => getGameById(game.id))
  
  res.json({
    success: true,
    data: fullGames
  })
})

router.get('/detail/:gameId', (req, res) => {
  const { gameId } = req.params
  
  const game = getGameById(gameId)
  
  if (!game) {
    return res.status(404).json({ error: '游戏不存在' })
  }
  
  res.json({
    success: true,
    data: game
  })
})

function getGameById(gameId) {
  const game = db.getOne('games', gameId)
  if (!game) return null
  
  const players = db.filter('players', p => p.gameId === gameId)
  players.sort((a, b) => a.playerId - b.playerId)
  
  const levels = db.getOne('gameLevels', gameId)
  
  const rounds = db.filter('rounds', r => r.gameId === gameId)
  rounds.sort((a, b) => a.roundNum - b.roundNum)
  
  return {
    gameId: game.id,
    mode: game.mode,
    status: game.status,
    winner: game.winner,
    startTime: game.startTime,
    endTime: game.endTime,
    players: players.map(p => ({
      id: p.playerId,
      name: p.name,
      team: p.team
    })),
    redLevel: levels?.redLevel || '2',
    blueLevel: levels?.blueLevel || '2',
    rounds: rounds.map(r => ({
      roundNum: r.roundNum,
      rankings: JSON.parse(r.rankings || '[]'),
      rankingText: r.rankingText,
      redUpgrade: r.redUpgrade,
      blueUpgrade: r.blueUpgrade,
      redLevelBefore: r.redLevelBefore,
      blueLevelBefore: r.blueLevelBefore,
      redLevelAfter: r.redLevelAfter,
      blueLevelAfter: r.blueLevelAfter,
      winningTeam: r.winningTeam,
      resultText: r.resultText,
      tribute: r.tribute ? JSON.parse(r.tribute) : null,
      timestamp: r.createdAt
    }))
  }
}

module.exports = router
