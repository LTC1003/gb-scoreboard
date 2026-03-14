import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { storage } from '@/utils/storage'

export interface PlayerStats {
  name: string
  totalGames: number
  wins: number
  losses: number
  winRate: number
  winStreak: number
  maxWinStreak: number
  totalLevelUp: number
}

export const useStatsStore = defineStore('stats', () => {
  const playerStats = ref<Record<string, any>>({})
  const gameHistory = ref<any[]>([])
  
  const totalGames = computed(() => gameHistory.value.length)
  const totalRounds = computed(() => {
    return gameHistory.value.reduce((sum, game) => sum + (game.rounds?.length || 0), 0)
  })
  const totalPlayers = computed(() => Object.keys(playerStats.value).length)
  
  function loadStats() {
    playerStats.value = storage.getPlayerStats()
    gameHistory.value = storage.getGameHistory()
  }
  
  function getPlayerRankings(type: 'winRate' | 'wins' | 'streak' = 'winRate'): PlayerStats[] {
    const stats = Object.values(playerStats.value) as any[]
    
    const rankings = stats.map(p => ({
      ...p,
      winRate: p.totalGames > 0 ? Math.round((p.wins / p.totalGames) * 100) : 0
    }))
    
    if (type === 'winRate') {
      rankings.sort((a, b) => b.winRate - a.winRate)
    } else if (type === 'wins') {
      rankings.sort((a, b) => b.wins - a.wins)
    } else if (type === 'streak') {
      rankings.sort((a, b) => b.maxWinStreak - a.maxWinStreak)
    }
    
    return rankings.slice(0, 10)
  }
  
  function getBestTeams() {
    const teamData: Record<string, any> = {}
    
    gameHistory.value.forEach(game => {
      if (!game.players || !game.rounds) return
      
      const winnerTeam = game.winner
      const redPlayers = game.players.filter((p: any) => p.team === 'red').map((p: any) => p.name).sort()
      const bluePlayers = game.players.filter((p: any) => p.team === 'blue').map((p: any) => p.name).sort()
      
      if (redPlayers.length >= 2) {
        const teamKey = redPlayers.join('+')
        if (!teamData[teamKey]) {
          teamData[teamKey] = {
            id: teamKey,
            players: redPlayers.join(' & '),
            wins: 0,
            total: 0
          }
        }
        teamData[teamKey].total++
        if (winnerTeam === 'red') {
          teamData[teamKey].wins++
        }
      }
      
      if (bluePlayers.length >= 2) {
        const teamKey = bluePlayers.join('+')
        if (!teamData[teamKey]) {
          teamData[teamKey] = {
            id: teamKey,
            players: bluePlayers.join(' & '),
            wins: 0,
            total: 0
          }
        }
        teamData[teamKey].total++
        if (winnerTeam === 'blue') {
          teamData[teamKey].wins++
        }
      }
    })
    
    let teams = Object.values(teamData)
    teams = teams.filter((t: any) => t.total >= 2)
    teams = teams.map((t: any) => ({
      ...t,
      winRate: Math.round((t.wins / t.total) * 100)
    }))
    teams.sort((a: any, b: any) => b.winRate - a.winRate || b.wins - a.wins)
    
    return teams.slice(0, 5)
  }
  
  function getRecentGames(limit: number = 10) {
    const modeTexts: Record<string, string> = {
      'standard4': '标准4人',
      'three': '三人掼蛋',
      'six': '六人团团转'
    }
    
    return gameHistory.value.slice(0, limit).map(game => {
      const date = new Date(game.startTime)
      const now = new Date()
      const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
      
      let timeText = ''
      if (diffDays === 0) {
        timeText = '今天'
      } else if (diffDays === 1) {
        timeText = '昨天'
      } else if (diffDays < 7) {
        timeText = `${diffDays}天前`
      } else {
        timeText = `${date.getMonth() + 1}月${date.getDate()}日`
      }
      
      return {
        gameId: game.gameId,
        modeText: modeTexts[game.mode] || '未知',
        timeText,
        isWin: game.winner === 'red',
        scoreText: `${game.redLevel} : ${game.blueLevel}`
      }
    })
  }
  
  return {
    playerStats,
    gameHistory,
    totalGames,
    totalRounds,
    totalPlayers,
    loadStats,
    getPlayerRankings,
    getBestTeams,
    getRecentGames
  }
})
