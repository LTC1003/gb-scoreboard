<template>
  <view class="history-container">
    <view
      v-if="history.length > 0"
      class="filter-section"
    >
      <scroll-view
        scroll-x
        class="filter-scroll"
      >
        <view class="filter-list">
          <view 
            class="filter-chip" 
            :class="{ active: filterMode === 'all' }"
            @tap="setFilter('all')"
          >
            <text class="chip-icon">
              🎮
            </text>
            <text class="chip-text">
              全部
            </text>
          </view>
          <view 
            class="filter-chip" 
            :class="{ active: filterMode === 'standard4' }"
            @tap="setFilter('standard4')"
          >
            <text class="chip-icon">
              👥
            </text>
            <text class="chip-text">
              标准4人
            </text>
          </view>
          <view 
            class="filter-chip" 
            :class="{ active: filterMode === 'three' }"
            @tap="setFilter('three')"
          >
            <text class="chip-icon">
              👤
            </text>
            <text class="chip-text">
              三人
            </text>
          </view>
          <view 
            class="filter-chip" 
            :class="{ active: filterMode === 'six' }"
            @tap="setFilter('six')"
          >
            <text class="chip-icon">
              👥👥
            </text>
            <text class="chip-text">
              六人
            </text>
          </view>
        </view>
      </scroll-view>
    </view>

    <view
      v-if="filteredHistory.length > 0"
      class="history-list"
    >
      <view 
        v-for="game in filteredHistory" 
        :key="game.gameId" 
        class="game-card"
        @tap="viewGameDetail(game)"
      >
        <view class="card-header">
          <view
            class="mode-badge"
            :class="game.mode"
          >
            <text class="mode-icon">
              {{ game.mode === 'standard4' ? '👥' : game.mode === 'three' ? '👤' : '👥👥' }}
            </text>
            <text class="mode-text">
              {{ game.modeText }}
            </text>
          </view>
          <view class="time-badge">
            <text class="time-icon">
              🕐
            </text>
            <text class="time-text">
              {{ game.timeText }}
            </text>
          </view>
        </view>
        
        <view class="card-body">
          <view class="team-block red">
            <view class="team-header">
              <view class="team-dot red" />
              <text class="team-label">
                红队
              </text>
            </view>
            <view class="team-players">
              {{ game.redPlayers }}
            </view>
          </view>
          
          <view class="vs-block">
            <view class="vs-badge">
              <text>VS</text>
            </view>
          </view>
          
          <view class="team-block blue">
            <view class="team-header">
              <view class="team-dot blue" />
              <text class="team-label">
                蓝队
              </text>
            </view>
            <view class="team-players">
              {{ game.bluePlayers }}
            </view>
          </view>
        </view>
        
        <view class="card-footer">
          <view class="score-display">
            <text class="score red">
              {{ game.redLevel }}
            </text>
            <text class="score-colon">
              :
            </text>
            <text class="score blue">
              {{ game.blueLevel }}
            </text>
          </view>
          <view
            class="winner-badge"
            :class="game.winner"
          >
            <text class="winner-icon">
              🏆
            </text>
            <text class="winner-text">
              {{ game.winnerText }}
            </text>
          </view>
        </view>
        
        <view class="card-stats">
          <view class="stat-item">
            <text class="stat-icon">
              📊
            </text>
            <text class="stat-value">
              {{ game.roundCount }}局
            </text>
          </view>
          <view class="stat-item">
            <text class="stat-icon">
              ⏱️
            </text>
            <text class="stat-value">
              {{ game.duration }}
            </text>
          </view>
        </view>
      </view>
    </view>

    <view
      v-else
      class="empty-state"
    >
      <view class="empty-illustration">
        <view class="empty-icon-wrapper">
          <text class="empty-icon">
            📋
          </text>
        </view>
        <view class="empty-dots">
          <view class="dot" />
          <view class="dot" />
          <view class="dot" />
        </view>
      </view>
      <text class="empty-title">
        暂无历史记录
      </text>
      <text class="empty-subtitle">
        开始一局新游戏，记录精彩对决
      </text>
      <button
        class="start-btn"
        @tap="goToIndex"
      >
        <text class="btn-icon">
          🎮
        </text>
        <text class="btn-text">
          开始游戏
        </text>
      </button>
    </view>

    <view
      class="detail-overlay"
      :class="{ show: showDetail }"
      @tap="hideDetail"
    >
      <view
        class="detail-panel"
        :class="{ show: showDetail }"
        @tap.stop
      >
        <view class="panel-handle" />
        <view class="panel-header">
          <text class="panel-title">
            游戏详情
          </text>
          <view
            class="close-btn"
            @tap="hideDetail"
          >
            <text>✕</text>
          </view>
        </view>
        
        <scroll-view
          scroll-y
          class="panel-content"
        >
          <view class="detail-section">
            <view class="section-header">
              <view class="section-icon">
                📋
              </view>
              <text class="section-title">
                基本信息
              </text>
            </view>
            <view class="info-list">
              <view class="info-item">
                <text class="info-label">
                  游戏模式
                </text>
                <view class="info-value-wrapper">
                  <text class="info-value">
                    {{ selectedGame?.modeText }}
                  </text>
                </view>
              </view>
              <view class="info-item">
                <text class="info-label">
                  开始时间
                </text>
                <text class="info-value">
                  {{ selectedGame?.startTimeText }}
                </text>
              </view>
              <view class="info-item">
                <text class="info-label">
                  游戏时长
                </text>
                <text class="info-value highlight">
                  {{ selectedGame?.duration }}
                </text>
              </view>
            </view>
          </view>
          
          <view class="detail-section">
            <view class="section-header">
              <view class="section-icon">
                👥
              </view>
              <text class="section-title">
                玩家阵容
              </text>
            </view>
            <view class="teams-display">
              <view class="team-card red">
                <view class="team-card-header">
                  <view class="team-dot red" />
                  <text class="team-name">
                    红队
                  </text>
                </view>
                <view class="team-player-list">
                  <view
                    v-for="name in selectedGame?.redPlayersList"
                    :key="name"
                    class="player-tag"
                  >
                    <text>{{ name }}</text>
                  </view>
                </view>
              </view>
              <view class="team-card blue">
                <view class="team-card-header">
                  <view class="team-dot blue" />
                  <text class="team-name">
                    蓝队
                  </text>
                </view>
                <view class="team-player-list">
                  <view
                    v-for="name in selectedGame?.bluePlayersList"
                    :key="name"
                    class="player-tag"
                  >
                    <text>{{ name }}</text>
                  </view>
                </view>
              </view>
            </view>
          </view>
          
          <view class="detail-section">
            <view class="section-header">
              <view class="section-icon">
                📊
              </view>
              <text class="section-title">
                对局记录
              </text>
            </view>
            <view class="rounds-list">
              <view
                v-for="round in selectedGame?.rounds"
                :key="round.roundNum"
                class="round-card"
              >
                <view class="round-header">
                  <view class="round-num-badge">
                    <text>第{{ round.roundNum }}局</text>
                  </view>
                  <view
                    class="round-result"
                    :class="round.winningTeam"
                  >
                    <text>{{ round.resultText }}</text>
                  </view>
                </view>
                <view class="round-info">
                  <text class="round-label">
                    名次顺序
                  </text>
                  <text class="round-value">
                    {{ round.rankingText }}
                  </text>
                </view>
                <view class="level-change">
                  <text class="level-before">
                    {{ round.redLevelBefore }} : {{ round.blueLevelBefore }}
                  </text>
                  <view class="level-arrow">
                    <text>→</text>
                  </view>
                  <text class="level-after">
                    {{ round.redLevelAfter }} : {{ round.blueLevelAfter }}
                  </text>
                </view>
              </view>
            </view>
          </view>
        </scroll-view>
        
        <view class="panel-actions">
          <button
            class="delete-btn"
            @tap="deleteGame"
          >
            <text class="btn-icon">
              🗑️
            </text>
            <text class="btn-text">
              删除记录
            </text>
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import { storage } from '@/utils/storage'

type Game = {
  gameId: string
  mode: string
  startTime: number
  endTime?: number
  players: any[]
  redLevel: string | number
  blueLevel: string | number
  rounds: any[]
  winner?: string
}

const history = ref<any[]>([])
const filteredHistory = ref<any[]>([])
const filterMode = ref('all')
const showDetail = ref(false)
const selectedGame = ref<any>(null)

onMounted(() => {
  loadHistory()
})

function loadHistory() {
  const rawHistory = storage.getGameHistory()
  history.value = rawHistory.map((game: Game) => processGameData(game))
  filteredHistory.value = history.value
}

function processGameData(game: Game) {
  const modeTexts: Record<string, string> = {
    'standard4': '标准4人',
    'three': '三人掼蛋',
    'six': '六人团团转'
  }
  
  const startDate = new Date(game.startTime)
  const endDate = game.endTime ? new Date(game.endTime) : new Date()
  
  return {
    ...game,
    modeText: modeTexts[game.mode] || '未知模式',
    timeText: formatDate(startDate),
    startTimeText: formatDateTime(startDate),
    duration: calculateDuration(startDate, endDate),
    redPlayers: game.players.filter(p => p.team === 'red').map(p => p.name).join('、'),
    bluePlayers: game.players.filter(p => p.team === 'blue').map(p => p.name).join('、'),
    redPlayersList: game.players.filter(p => p.team === 'red').map(p => p.name),
    bluePlayersList: game.players.filter(p => p.team === 'blue').map(p => p.name),
    winnerText: game.winner === 'red' ? '红队获胜' : '蓝队获胜',
    roundCount: game.rounds?.length || 0
  }
}

function formatDate(date: Date): string {
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours().toString().padStart(2, '0')
  const minute = date.getMinutes().toString().padStart(2, '0')
  return `${month}月${day}日 ${hour}:${minute}`
}

function formatDateTime(date: Date): string {
  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  const hour = date.getHours().toString().padStart(2, '0')
  const minute = date.getMinutes().toString().padStart(2, '0')
  return `${year}-${month}-${day} ${hour}:${minute}`
}

function calculateDuration(start: Date, end: Date): string {
  const diff = end.getTime() - start.getTime()
  const minutes = Math.floor(diff / 60000)
  
  if (minutes < 60) {
    return `${minutes}分钟`
  }
  
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return `${hours}小时${remainingMinutes}分钟`
}

function setFilter(mode: string) {
  filterMode.value = mode
  
  if (mode === 'all') {
    filteredHistory.value = history.value
  } else {
    filteredHistory.value = history.value.filter(game => game.mode === mode)
  }
}

function viewGameDetail(game: any) {
  selectedGame.value = game
  showDetail.value = true
}

function hideDetail() {
  showDetail.value = false
  selectedGame.value = null
}

function deleteGame() {
  if (!selectedGame.value) return
  
  Taro.showModal({
    title: '删除记录',
    content: '确定要删除这条游戏记录吗？',
    confirmText: '删除',
    confirmColor: '#e74c3c',
    success: (res) => {
      if (res.confirm) {
        storage.deleteGameFromHistory(selectedGame.value.gameId)
        loadHistory()
        hideDetail()
        
        Taro.showToast({
          title: '已删除',
          icon: 'success'
        })
      }
    }
  })
}

function goToIndex() {
  Taro.switchTab({
    url: '/pages/index/index'
  })
}
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';
@import '@/styles/mixins.scss';

.history-container {
  min-height: 100vh;
  padding: $spacing-lg;
  padding-bottom: calc($spacing-3xl + env(safe-area-inset-bottom));
}

// 筛选区域
.filter-section {
  margin-bottom: $spacing-lg;
}

.filter-scroll {
  width: 100%;
  white-space: nowrap;
}

.filter-list {
  display: inline-flex;
  gap: $spacing-sm;
  padding: $spacing-xs 0;
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  gap: $spacing-xs;
  padding: $spacing-sm $spacing-lg;
  background: $color-bg-card;
  border-radius: $radius-full;
  border: 2rpx solid $color-border;
  transition: all $duration-normal $ease-out;
  
  &.active {
    background: $gradient-primary;
    border-color: transparent;
    
    .chip-icon,
    .chip-text {
      color: $color-text-white;
    }
  }
}

.chip-icon {
  font-size: 24rpx;
}

.chip-text {
  font-size: $font-size-sm;
  color: $color-text-secondary;
  font-weight: $font-weight-medium;
}

// 历史列表
.history-list {
  @include flex-column;
  gap: $spacing-lg;
}

.game-card {
  @include card($spacing-xl);
  transition: all $duration-normal $ease-out;
  
  &:active {
    transform: scale(0.98);
  }
}

.card-header {
  @include flex-between;
  margin-bottom: $spacing-lg;
}

.mode-badge {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  padding: $spacing-xs $spacing-md;
  border-radius: $radius-lg;
  
  &.standard4 {
    background: linear-gradient(135deg, rgba($color-primary, 0.15) 0%, rgba($color-primary, 0.05) 100%);
    
    .mode-text {
      color: $color-primary;
    }
  }
  
  &.three {
    background: linear-gradient(135deg, rgba($color-success, 0.15) 0%, rgba($color-success, 0.05) 100%);
    
    .mode-text {
      color: $color-success;
    }
  }
  
  &.six {
    background: linear-gradient(135deg, rgba($color-warning, 0.15) 0%, rgba($color-warning, 0.05) 100%);
    
    .mode-text {
      color: $color-warning;
    }
  }
}

.mode-icon {
  font-size: 24rpx;
}

.mode-text {
  font-size: $font-size-xs;
  font-weight: $font-weight-semibold;
}

.time-badge {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
}

.time-icon {
  font-size: 24rpx;
}

.time-text {
  font-size: $font-size-xs;
  color: $color-text-tertiary;
}

.card-body {
  display: flex;
  align-items: center;
  margin-bottom: $spacing-lg;
  padding-bottom: $spacing-lg;
  border-bottom: 2rpx solid $color-border-light;
}

.team-block {
  flex: 1;
  
  &.red {
    .team-label {
      color: $color-red-team;
    }
  }
  
  &.blue {
    text-align: right;
    
    .team-header {
      justify-content: flex-end;
    }
    
    .team-label {
      color: $color-blue-team;
    }
  }
}

.team-header {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  margin-bottom: $spacing-xs;
}

.team-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  
  &.red {
    background: $color-red-team;
  }
  
  &.blue {
    background: $color-blue-team;
  }
}

.team-label {
  font-size: $font-size-xs;
  font-weight: $font-weight-semibold;
}

.team-players {
  font-size: $font-size-sm;
  color: $color-text-primary;
  font-weight: $font-weight-medium;
}

.vs-block {
  padding: 0 $spacing-md;
}

.vs-badge {
  width: 56rpx;
  height: 56rpx;
  background: $color-bg-card-hover;
  border-radius: 50%;
  @include flex-center;
  font-size: $font-size-xs;
  font-weight: $font-weight-bold;
  color: $color-text-tertiary;
}

.card-footer {
  @include flex-between;
  margin-bottom: $spacing-md;
}

.score-display {
  display: flex;
  align-items: center;
}

.score {
  font-size: $font-size-2xl;
  font-weight: $font-weight-bold;
  
  &.red {
    color: $color-red-team;
  }
  
  &.blue {
    color: $color-blue-team;
  }
}

.score-colon {
  font-size: $font-size-xl;
  color: $color-text-tertiary;
  margin: 0 $spacing-sm;
}

.winner-badge {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  padding: $spacing-xs $spacing-md;
  border-radius: $radius-full;
  
  &.red {
    background: rgba($color-red-team, 0.1);
    
    .winner-text {
      color: $color-red-team;
    }
  }
  
  &.blue {
    background: rgba($color-blue-team, 0.1);
    
    .winner-text {
      color: $color-blue-team;
    }
  }
}

.winner-icon {
  font-size: 24rpx;
}

.winner-text {
  font-size: $font-size-xs;
  font-weight: $font-weight-semibold;
}

.card-stats {
  display: flex;
  gap: $spacing-xl;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
}

.stat-icon {
  font-size: 24rpx;
}

.stat-value {
  font-size: $font-size-sm;
  color: $color-text-tertiary;
}

// 空状态
.empty-state {
  @include flex-column;
  align-items: center;
  padding: $spacing-3xl 0;
}

.empty-illustration {
  position: relative;
  margin-bottom: $spacing-xl;
}

.empty-icon-wrapper {
  width: 200rpx;
  height: 200rpx;
  background: linear-gradient(135deg, #F0F4F8 0%, #E8ECF0 100%);
  border-radius: 50%;
  @include flex-center;
}

.empty-icon {
  font-size: 100rpx;
}

.empty-dots {
  position: absolute;
  bottom: -20rpx;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: $spacing-sm;
}

.dot {
  width: 16rpx;
  height: 16rpx;
  background: $color-border;
  border-radius: 50%;
  
  &:nth-child(2) {
    background: $color-primary;
  }
}

.empty-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-semibold;
  color: $color-text-primary;
  margin-bottom: $spacing-xs;
}

.empty-subtitle {
  font-size: $font-size-sm;
  color: $color-text-tertiary;
  margin-bottom: $spacing-xl;
}

.start-btn {
  @include button-primary;
  gap: $spacing-sm;
  
  .btn-icon {
    font-size: 32rpx;
  }
}

// 详情弹窗
.detail-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0);
  z-index: 1000;
  @include flex-center;
  align-items: flex-end;
  pointer-events: none;
  transition: background $duration-normal $ease-out;
  
  &.show {
    background: rgba(0, 0, 0, 0.5);
    pointer-events: auto;
  }
}

.detail-panel {
  width: 100%;
  max-height: 80vh;
  background: $color-bg-card;
  border-radius: $radius-2xl $radius-2xl 0 0;
  @include flex-column;
  transform: translateY(100%);
  transition: transform $duration-normal $ease-out;
  
  &.show {
    transform: translateY(0);
  }
}

.panel-handle {
  width: 80rpx;
  height: 8rpx;
  background: $color-border;
  border-radius: $radius-full;
  margin: $spacing-lg auto;
}

.panel-header {
  @include flex-between;
  padding: 0 $spacing-xl $spacing-lg;
  border-bottom: 2rpx solid $color-border-light;
}

.panel-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $color-text-primary;
}

.close-btn {
  width: 56rpx;
  height: 56rpx;
  background: $color-bg-card-hover;
  border-radius: 50%;
  @include flex-center;
  color: $color-text-tertiary;
  font-size: $font-size-base;
}

.panel-content {
  flex: 1;
  padding: $spacing-xl;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: $spacing-xl;
}

.section-header {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  margin-bottom: $spacing-lg;
}

.section-icon {
  font-size: 32rpx;
}

.section-title {
  font-size: $font-size-base;
  font-weight: $font-weight-semibold;
  color: $color-text-primary;
}

.info-list {
  @include flex-column;
  gap: $spacing-md;
}

.info-item {
  @include flex-between;
  padding: $spacing-md;
  background: $color-bg-card-hover;
  border-radius: $radius-lg;
}

.info-label {
  font-size: $font-size-sm;
  color: $color-text-tertiary;
}

.info-value {
  font-size: $font-size-sm;
  color: $color-text-primary;
  font-weight: $font-weight-medium;
  
  &.highlight {
    color: $color-primary;
  }
}

// 玩家阵容
.teams-display {
  display: flex;
  gap: $spacing-md;
}

.team-card {
  flex: 1;
  padding: $spacing-lg;
  border-radius: $radius-xl;
  
  &.red {
    background: linear-gradient(135deg, rgba($color-red-team, 0.1) 0%, rgba($color-red-team, 0.05) 100%);
  }
  
  &.blue {
    background: linear-gradient(135deg, rgba($color-blue-team, 0.1) 0%, rgba($color-blue-team, 0.05) 100%);
  }
}

.team-card-header {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  margin-bottom: $spacing-md;
}

.team-name {
  font-size: $font-size-sm;
  font-weight: $font-weight-semibold;
}

.team-player-list {
  @include flex-column;
  gap: $spacing-xs;
}

.player-tag {
  padding: $spacing-xs $spacing-sm;
  background: rgba(255, 255, 255, 0.6);
  border-radius: $radius-sm;
  font-size: $font-size-xs;
  color: $color-text-primary;
}

// 对局记录
.rounds-list {
  @include flex-column;
  gap: $spacing-md;
}

.round-card {
  padding: $spacing-lg;
  background: $color-bg-card-hover;
  border-radius: $radius-xl;
}

.round-header {
  @include flex-between;
  margin-bottom: $spacing-md;
}

.round-num-badge {
  padding: $spacing-xs $spacing-md;
  background: $color-bg-card;
  border-radius: $radius-full;
  font-size: $font-size-xs;
  font-weight: $font-weight-semibold;
  color: $color-text-primary;
}

.round-result {
  padding: $spacing-xs $spacing-md;
  border-radius: $radius-sm;
  font-size: $font-size-xs;
  font-weight: $font-weight-semibold;
  
  &.red {
    background: rgba($color-red-team, 0.15);
    color: $color-red-team;
  }
  
  &.blue {
    background: rgba($color-blue-team, 0.15);
    color: $color-blue-team;
  }
}

.round-info {
  @include flex-between;
  margin-bottom: $spacing-sm;
}

.round-label {
  font-size: $font-size-xs;
  color: $color-text-tertiary;
}

.round-value {
  font-size: $font-size-xs;
  color: $color-text-secondary;
}

.level-change {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $spacing-md;
  padding-top: $spacing-sm;
}

.level-before {
  font-size: $font-size-sm;
  color: $color-text-tertiary;
}

.level-arrow {
  width: 40rpx;
  height: 40rpx;
  background: $color-bg-card;
  border-radius: 50%;
  @include flex-center;
  color: $color-text-tertiary;
  font-size: $font-size-xs;
}

.level-after {
  font-size: $font-size-sm;
  font-weight: $font-weight-semibold;
  color: $color-primary;
}

// 操作按钮
.panel-actions {
  padding: $spacing-lg $spacing-xl calc($spacing-lg + env(safe-area-inset-bottom));
  border-top: 2rpx solid $color-border-light;
}

.delete-btn {
  width: 100%;
  @include button-danger;
  gap: $spacing-sm;
  
  .btn-icon {
    font-size: 32rpx;
  }
}
</style>
