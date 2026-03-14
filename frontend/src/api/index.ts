import Taro from '@tarojs/taro'

const BASE_URL = process.env.TARO_APP_API_URL || 'http://localhost:3000/api'

interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: any
  header?: Record<string, string>
}

interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

async function request<T = any>(options: RequestOptions): Promise<ApiResponse<T>> {
  const { url, method = 'GET', data, header = {} } = options
  
  try {
    const token = Taro.getStorageSync('token')
    if (token) {
      header['Authorization'] = `Bearer ${token}`
    }
    
    const response = await Taro.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        ...header
      }
    })
    
    if (response.statusCode === 200) {
      return response.data as ApiResponse<T>
    } else if (response.statusCode === 401) {
      Taro.removeStorageSync('token')
      Taro.removeStorageSync('userId')
      return { success: false, error: '未授权，请重新登录' }
    } else {
      return { success: false, error: response.data?.error || '请求失败' }
    }
  } catch (error: any) {
    console.error('API请求错误:', error)
    return { success: false, error: error.message || '网络错误' }
  }
}

export const api = {
  auth: {
    login(openid: string, nickname?: string, avatar?: string) {
      return request({
        url: '/auth/login',
        method: 'POST',
        data: { openid, nickname, avatar }
      })
    },
    
    getProfile(userId: string) {
      return request({
        url: `/auth/profile/${userId}`
      })
    },
    
    updateProfile(userId: string, data: { nickname?: string; avatar?: string }) {
      return request({
        url: `/auth/profile/${userId}`,
        method: 'PUT',
        data
      })
    }
  },
  
  game: {
    create(userId: string, mode: string, players: any[]) {
      return request({
        url: '/game/create',
        method: 'POST',
        data: { userId, mode, players }
      })
    },
    
    getCurrent(userId: string) {
      return request({
        url: `/game/current/${userId}`
      })
    },
    
    recordRound(gameId: string, rankings: number[], tribute?: any) {
      return request({
        url: '/game/round',
        method: 'POST',
        data: { gameId, rankings, tribute }
      })
    },
    
    undo(gameId: string) {
      return request({
        url: `/game/undo/${gameId}`,
        method: 'POST'
      })
    },
    
    end(gameId: string) {
      return request({
        url: `/game/end/${gameId}`,
        method: 'POST'
      })
    },
    
    delete(gameId: string) {
      return request({
        url: `/game/${gameId}`,
        method: 'DELETE'
      })
    },
    
    getHistory(userId: string, params?: { mode?: string; limit?: number; offset?: number }) {
      const query = new URLSearchParams(params as any).toString()
      return request({
        url: `/game/history/${userId}${query ? `?${query}` : ''}`
      })
    },
    
    getDetail(gameId: string) {
      return request({
        url: `/game/detail/${gameId}`
      })
    }
  },
  
  stats: {
    getOverview(userId: string) {
      return request({
        url: `/stats/overview/${userId}`
      })
    },
    
    getRankings(userId: string, type?: 'winRate' | 'wins' | 'streak') {
      return request({
        url: `/stats/rankings/${userId}${type ? `?type=${type}` : ''}`
      })
    },
    
    getTeams(userId: string) {
      return request({
        url: `/stats/teams/${userId}`
      })
    },
    
    getRecent(userId: string, limit?: number) {
      return request({
        url: `/stats/recent/${userId}${limit ? `?limit=${limit}` : ''}`
      })
    }
  }
}

export default api
