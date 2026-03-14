const express = require('express')
const router = express.Router()
const { db } = require('../database/init')

router.get('/overview/:userId', (req, res) => {
  const { userId } = req.params
  
  const games = db.filter('games', g => g.userId === userId && g.status === 'ended')
  const totalGames = games.length
  
  let totalRounds = 0
  games.forEach(game => {
    const rounds = db.filter('rounds', r => r.gameId === game.id)
    totalRounds += rounds.length
  })
  
  const players = db.filter('players', p => {
    const game = db.getOne('games', p.gameId)
    return game && game.userId === userId
  })
  
  const uniqueNames = new Set(players.map(p => p.name))
  const totalPlayers = uniqueNames.size
  
  res.json({
    success: true,
    data: {
      totalGames,
      totalRounds,
      totalPlayers
    }
  })
})

router.get('/rankings/:userId', (req, res) => {
  const { userId } = req.params
  const { type = 'winRate' } = req.query
  
  const games = db.filter('games', g => g.userId === userId && g.status === 'ended')
  
  const playerStats = {}
  
  games.forEach(game => {
    const players = db.filter('players', p => p.gameId === game.id)
    
    players.forEach(player => {
      if (!playerStats[player.name]) {
        playerStats[player.name] = {
          name: player.name,
          totalGames: 0,
          wins: 0,
          losses: 0,
          maxWinStreak: 0
        }
      }
      
      playerStats[player.name].totalGames++
      
      if ((game.winner === 'red' && player.team === 'red') ||
          (game.winner === 'blue' && player.team === 'blue')) {
        playerStats[player.name].wins++
      } else {
        playerStats[player.name].losses++
      }
    })
  })
  
  let rankings = Object.values(playerStats).map(s => ({
    ...s,
    winRate: s.totalGames > 0 ? Math.round((s.wins / s.totalGames) * 100) : 0
  }))
  
  if (type === 'winRate') {
    rankings.sort((a, b) => b.winRate - a.winRate)
  } else if (type === 'wins') {
    rankings.sort((a, b) => b.wins - a.wins)
  } else if (type === 'streak') {
    rankings.sort((a, b) => b.maxWinStreak - a.maxWinStreak)
  }
  
  rankings = rankings.slice(0, 10).map((r, index) => ({
    ...r,
    rank: index + 1,
    displayValue: type === 'winRate' ? `${r.winRate}%` : type === 'wins' ? r.wins : r.maxWinStreak,
    displayLabel: type === 'winRate' ? '胜率' : type === 'wins' ? '胜场' : '连胜'
  }))
  
  res.json({
    success: true,
    data: rankings
  })
})

router.get('/teams/:userId', (req, res) => {
  const { userId } = req.params
  
  const games = db.filter('games', g => g.userId === userId && g.status === 'ended')
  
  const teamStats = {}
  
  games.forEach(game => {
    const players = db.filter('players', p => p.gameId === game.id)
    
    const redPlayers = players.filter(p => p.team === 'red').map(p => p.name).sort().join(' & ')
    const bluePlayers = players.filter(p => p.team === 'blue').map(p => p.name).sort().join(' & ')
    
    if (redPlayers) {
      if (!teamStats[redPlayers]) {
        teamStats[redPlayers] = { wins: 0, total: 0 }
      }
      teamStats[redPlayers].total++
      if (game.winner === 'red') {
        teamStats[redPlayers].wins++
      }
    }
    
    if (bluePlayers) {
      if (!teamStats[bluePlayers]) {
        teamStats[bluePlayers] = { wins: 0, total: 0 }
      }
      teamStats[bluePlayers].total++
      if (game.winner === 'blue') {
        teamStats[bluePlayers].wins++
      }
    }
  })
  
  let teams = Object.entries(teamStats)
    .filter(([_, stats]) => stats.total >= 2)
    .map(([players, stats]) => ({
      players,
      wins: stats.wins,
      total: stats.total,
      winRate: Math.round((stats.wins / stats.total) * 100)
    }))
    .sort((a, b) => b.winRate - a.winRate || b.wins - a.wins)
    .slice(0, 5)
  
  res.json({
    success: true,
    data: teams
  })
})

router.get('/recent/:userId', (req, res) => {
  const { userId } = req.params
  const { limit = 10 } = req.query
  
  let games = db.filter('games', g => g.userId === userId && g.status === 'ended')
  games.sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
  games = games.slice(0, Number(limit))
  
  const modeTexts = {
    'standard4': '标准4人',
    'three': '三人掼蛋',
    'six': '六人团团转'
  }
  
  const recentGames = games.map(game => {
    const levels = db.getOne('gameLevels', game.id)
    const startDate = new Date(game.startTime)
    const now = new Date()
    const diffDays = Math.floor((now - startDate) / (1000 * 60 * 60 * 24))
    
    let timeText = ''
    if (diffDays === 0) timeText = '今天'
    else if (diffDays === 1) timeText = '昨天'
    else if (diffDays < 7) timeText = `${diffDays}天前`
    else timeText = `${startDate.getMonth() + 1}月${startDate.getDate()}日`
    
    return {
      gameId: game.id,
      modeText: modeTexts[game.mode] || '未知',
      timeText,
      isWin: game.winner === 'red',
      scoreText: `${levels?.redLevel || '2'} : ${levels?.blueLevel || '2'}`
    }
  })
  
  res.json({
    success: true,
    data: recentGames
  })
})

module.exports = router
