import Taro from '@tarojs/taro'

const STORAGE_KEYS = {
  CURRENT_GAME: 'current_game',
  GAME_HISTORY: 'game_history',
  PLAYER_STATS: 'player_stats',
  SETTINGS: 'settings'
}

export const storage = {
  getCurrentGame() {
    try {
      const game = Taro.getStorageSync(STORAGE_KEYS.CURRENT_GAME)
      return game || null
    } catch (e) {
      console.error('获取当前游戏失败:', e)
      return null
    }
  },

  saveCurrentGame(game: any) {
    try {
      Taro.setStorageSync(STORAGE_KEYS.CURRENT_GAME, game)
      return true
    } catch (e) {
      console.error('保存当前游戏失败:', e)
      return false
    }
  },

  clearCurrentGame() {
    try {
      Taro.removeStorageSync(STORAGE_KEYS.CURRENT_GAME)
      return true
    } catch (e) {
      console.error('清除当前游戏失败:', e)
      return false
    }
  },

  getGameHistory() {
    try {
      const history = Taro.getStorageSync(STORAGE_KEYS.GAME_HISTORY)
      return history || []
    } catch (e) {
      console.error('获取游戏历史失败:', e)
      return []
    }
  },

  saveGameToHistory(game: any) {
    try {
      const history = this.getGameHistory()
      history.unshift(game)
      if (history.length > 100) {
        history.pop()
      }
      Taro.setStorageSync(STORAGE_KEYS.GAME_HISTORY, history)
      return true
    } catch (e) {
      console.error('保存游戏历史失败:', e)
      return false
    }
  },

  deleteGameFromHistory(gameId: string) {
    try {
      const history = this.getGameHistory()
      const index = history.findIndex((g: any) => g.gameId === gameId)
      if (index > -1) {
        history.splice(index, 1)
        Taro.setStorageSync(STORAGE_KEYS.GAME_HISTORY, history)
      }
      return true
    } catch (e) {
      console.error('删除游戏历史失败:', e)
      return false
    }
  },

  getPlayerStats() {
    try {
      const stats = Taro.getStorageSync(STORAGE_KEYS.PLAYER_STATS)
      return stats || {}
    } catch (e) {
      console.error('获取玩家统计失败:', e)
      return {}
    }
  },

  updatePlayerStats(playerName: string, isWin: boolean, levelUp: number) {
    try {
      const stats = this.getPlayerStats()
      if (!stats[playerName]) {
        stats[playerName] = {
          name: playerName,
          totalGames: 0,
          wins: 0,
          losses: 0,
          totalLevelUp: 0,
          maxLevel: 2,
          winStreak: 0,
          maxWinStreak: 0
        }
      }
      
      const player = stats[playerName]
      player.totalGames++
      
      if (isWin) {
        player.wins++
        player.winStreak++
        player.maxWinStreak = Math.max(player.maxWinStreak, player.winStreak)
      } else {
        player.losses++
        player.winStreak = 0
      }
      
      player.totalLevelUp += levelUp
      
      Taro.setStorageSync(STORAGE_KEYS.PLAYER_STATS, stats)
      return true
    } catch (e) {
      console.error('更新玩家统计失败:', e)
      return false
    }
  },

  getSettings() {
    try {
      const settings = Taro.getStorageSync(STORAGE_KEYS.SETTINGS)
      return settings || {
        passACondition: 'doubleUp',
        enableTribute: true,
        soundEnabled: true
      }
    } catch (e) {
      console.error('获取设置失败:', e)
      return {
        passACondition: 'doubleUp',
        enableTribute: true,
        soundEnabled: true
      }
    }
  },

  saveSettings(settings: any) {
    try {
      Taro.setStorageSync(STORAGE_KEYS.SETTINGS, settings)
      return true
    } catch (e) {
      console.error('保存设置失败:', e)
      return false
    }
  }
}

export default storage
