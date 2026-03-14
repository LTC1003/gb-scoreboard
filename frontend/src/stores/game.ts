import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Taro from '@tarojs/taro'
import { storage } from '@/utils/storage'
import { calculateUpgrade, applyLevelUpgrade, checkGameEnd, calculateTribute } from '@/utils/calculator'

export interface Player {
  id: number
  name: string
  team: string
}

export interface Round {
  roundNum: number
  rankings: number[]
  rankingText: string
  redUpgrade: number
  blueUpgrade: number
  redLevelBefore: string | number
  blueLevelBefore: string | number
  redLevelAfter: string | number
  blueLevelAfter: string | number
  winningTeam: string
  resultText: string
  timestamp: number
  tribute?: any
}

export interface Game {
  gameId: string
  mode: string
  startTime: number
  players: Player[]
  teams: {
    red: number[]
    blue: number[]
  }
  redLevel: string | number
  blueLevel: string | number
  rounds: Round[]
  status: string
  winner?: string
  endTime?: number
}

export const useGameStore = defineStore('game', () => {
  const currentGame = ref<Game | null>(null)
  const gameMode = ref<string>('standard4')
  
  const hasCurrentGame = computed(() => currentGame.value !== null)
  const redPlayers = computed(() => currentGame.value?.players.filter(p => p.team === 'red') || [])
  const bluePlayers = computed(() => currentGame.value?.players.filter(p => p.team === 'blue') || [])
  const isGameEnded = computed(() => currentGame.value?.status === 'ended')
  
  function loadCurrentGame() {
    const game = storage.getCurrentGame()
    if (game) {
      currentGame.value = game
      gameMode.value = game.mode
    }
  }
  
  function initNewGame(mode: string, players: Player[]) {
    const gameData: Game = {
      gameId: generateGameId(),
      mode: mode,
      startTime: Date.now(),
      players: players,
      teams: {
        red: players.filter(p => p.team === 'red').map(p => p.id),
        blue: players.filter(p => p.team === 'blue').map(p => p.id)
      },
      redLevel: 2,
      blueLevel: 2,
      rounds: [],
      status: 'playing'
    }
    
    currentGame.value = gameData
    gameMode.value = mode
    storage.saveCurrentGame(gameData)
    
    return gameData
  }
  
  function generateGameId(): string {
    const now = new Date()
    const year = now.getFullYear()
    const month = (now.getMonth() + 1).toString().padStart(2, '0')
    const day = now.getDate().toString().padStart(2, '0')
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    return `${year}${month}${day}_${random}`
  }
  
  function recordRound(rankings: number[], tribute?: any) {
    if (!currentGame.value) return null
    
    const players = currentGame.value.players
    const result = calculateUpgrade(players, rankings)
    
    const roundNum = currentGame.value.rounds.length + 1
    const rankingText = rankings.map(id => {
      const player = players.find(p => p.id === id)
      return player?.name || ''
    }).join(' → ')
    
    let winningTeam = 'none'
    if (result.redUpgrade > 0) {
      winningTeam = 'red'
    } else if (result.blueUpgrade > 0) {
      winningTeam = 'blue'
    }
    
    const resultTypeTexts: Record<string, string> = {
      'doubleUp': '双上（升3级）',
      'oneThree': '1、3名同队（升2级）',
      'oneFour': '1、4名同队（升1级）'
    }
    
    const newRedLevel = applyLevelUpgrade(currentGame.value.redLevel, result.redUpgrade)
    const newBlueLevel = applyLevelUpgrade(currentGame.value.blueLevel, result.blueUpgrade)
    
    const round: Round = {
      roundNum,
      rankings,
      rankingText,
      redUpgrade: result.redUpgrade,
      blueUpgrade: result.blueUpgrade,
      redLevelBefore: currentGame.value.redLevel,
      blueLevelBefore: currentGame.value.blueLevel,
      redLevelAfter: newRedLevel,
      blueLevelAfter: newBlueLevel,
      winningTeam,
      resultText: resultTypeTexts[result.resultType] || '',
      timestamp: Date.now(),
      tribute
    }
    
    currentGame.value.rounds.push(round)
    currentGame.value.redLevel = newRedLevel
    currentGame.value.blueLevel = newBlueLevel
    
    const gameEndCheck = checkGameEnd(newRedLevel, newBlueLevel, 'doubleUp')
    if (gameEndCheck.redWin || gameEndCheck.blueWin) {
      currentGame.value.status = 'ended'
      currentGame.value.winner = gameEndCheck.redWin ? 'red' : 'blue'
      currentGame.value.endTime = Date.now()
    }
    
    storage.saveCurrentGame(currentGame.value)
    
    return round
  }
  
  function undoLastRound() {
    if (!currentGame.value || currentGame.value.rounds.length === 0) return false
    
    currentGame.value.rounds.pop()
    
    let redLevel: string | number = 2
    let blueLevel: string | number = 2
    
    currentGame.value.rounds.forEach(round => {
      redLevel = applyLevelUpgrade(redLevel, round.redUpgrade)
      blueLevel = applyLevelUpgrade(blueLevel, round.blueUpgrade)
    })
    
    currentGame.value.redLevel = redLevel
    currentGame.value.blueLevel = blueLevel
    currentGame.value.status = 'playing'
    
    storage.saveCurrentGame(currentGame.value)
    
    return true
  }
  
  function endGame() {
    if (!currentGame.value) return false
    
    currentGame.value.status = 'ended'
    currentGame.value.endTime = Date.now()
    
    storage.saveGameToHistory(currentGame.value)
    storage.clearCurrentGame()
    
    const game = currentGame.value
    currentGame.value = null
    
    return game
  }
  
  function abandonGame() {
    storage.clearCurrentGame()
    currentGame.value = null
  }
  
  function updatePlayers(players: Player[]) {
    if (!currentGame.value) return false
    
    currentGame.value.players = players
    currentGame.value.teams = {
      red: players.filter(p => p.team === 'red').map(p => p.id),
      blue: players.filter(p => p.team === 'blue').map(p => p.id)
    }
    
    storage.saveCurrentGame(currentGame.value)
    return true
  }
  
  return {
    currentGame,
    gameMode,
    hasCurrentGame,
    redPlayers,
    bluePlayers,
    isGameEnded,
    loadCurrentGame,
    initNewGame,
    recordRound,
    undoLastRound,
    endGame,
    abandonGame,
    updatePlayers
  }
})
