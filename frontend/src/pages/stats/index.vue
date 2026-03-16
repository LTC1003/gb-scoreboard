<template>
  <view class="stats-container">
    <view class="overview-section">
      <view class="overview-header">
        <view class="header-icon">
          📊
        </view>
        <text class="header-title">
          总体统计
        </text>
      </view>
      <view class="stats-grid">
        <view class="stat-card">
          <view class="stat-icon-wrapper games">
            <text class="stat-icon">
              🎮
            </text>
          </view>
          <text class="stat-value">
            {{ totalGames }}
          </text>
          <text class="stat-label">
            总场次
          </text>
        </view>
        <view class="stat-card">
          <view class="stat-icon-wrapper rounds">
            <text class="stat-icon">
              🎯
            </text>
          </view>
          <text class="stat-value">
            {{ totalRounds }}
          </text>
          <text class="stat-label">
            总局数
          </text>
        </view>
        <view class="stat-card">
          <view class="stat-icon-wrapper players">
            <text class="stat-icon">
              👥
            </text>
          </view>
          <text class="stat-value">
            {{ totalPlayers }}
          </text>
          <text class="stat-label">
            玩家数
          </text>
        </view>
      </view>
    </view>

    <view
      v-if="playerRankings.length > 0"
      class="ranking-section"
    >
      <view class="section-header">
        <view class="section-title-group">
          <text class="section-icon">
            🏆
          </text>
          <text class="section-title">
            玩家排行榜
          </text>
        </view>
      </view>
      
      <view class="ranking-tabs">
        <view 
          class="tab-item" 
          :class="{ active: rankType === 'winRate' }"
          @tap="setRankType('winRate')"
        >
          <text class="tab-icon">
            📈
          </text>
          <text class="tab-text">
            胜率榜
          </text>
        </view>
        <view 
          class="tab-item" 
          :class="{ active: rankType === 'wins' }"
          @tap="setRankType('wins')"
        >
          <text class="tab-icon">
            🏅
          </text>
          <text class="tab-text">
            胜场榜
          </text>
        </view>
        <view 
          class="tab-item" 
          :class="{ active: rankType === 'streak' }"
          @tap="setRankType('streak')"
        >
          <text class="tab-icon">
            🔥
          </text>
          <text class="tab-text">
            连胜榜
          </text>
        </view>
      </view>
      
      <view class="ranking-list">
        <view 
          v-for="(item, index) in playerRankings" 
          :key="item.name" 
          class="ranking-item"
        >
          <view
            class="rank-badge"
            :class="{ top: index < 3, gold: index === 0, silver: index === 1, bronze: index === 2 }"
          >
            <text
              v-if="index < 3"
              class="rank-medal"
            >
              {{ index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉' }}
            </text>
            <text
              v-else
              class="rank-num"
            >
              {{ index + 1 }}
            </text>
          </view>
          <view class="player-info">
            <view
              class="player-avatar"
              :style="{ background: getAvatarColor(index) }"
            >
              <text class="avatar-text">
                {{ item.name.charAt(0) }}
              </text>
            </view>
            <view class="player-details">
              <text class="player-name">
                {{ item.name }}
              </text>
              <text class="player-games">
                {{ item.totalGames }}场
              </text>
            </view>
          </view>
          <view class="rank-value">
            <text class="value-num">
              {{ item.displayValue }}
            </text>
            <text class="value-label">
              {{ item.displayLabel }}
            </text>
          </view>
        </view>
      </view>
    </view>

    <view
      v-if="bestTeams.length > 0"
      class="teams-section"
    >
      <view class="section-header">
        <view class="section-title-group">
          <text class="section-icon">
            🤝
          </text>
          <text class="section-title">
            最佳搭档
          </text>
        </view>
      </view>
      
      <view class="teams-list">
        <view
          v-for="(item, index) in bestTeams"
          :key="item.id"
          class="team-item"
        >
          <view
            class="team-rank"
            :class="{ top: index < 3 }"
          >
            <text>{{ index + 1 }}</text>
          </view>
          <view class="team-content">
            <view class="team-players">
              <text class="players-text">
                {{ item.players }}
              </text>
            </view>
            <view class="team-stats">
              <view class="stat-badge wins">
                <text class="badge-icon">
                  ✓
                </text>
                <text class="badge-value">
                  {{ item.wins }}胜
                </text>
              </view>
              <view class="stat-badge rate">
                <text class="badge-icon">
                  📊
                </text>
                <text class="badge-value">
                  {{ item.winRate }}%
                </text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view
      v-if="recentGames.length > 0"
      class="recent-section"
    >
      <view class="section-header">
        <view class="section-title-group">
          <text class="section-icon">
            📋
          </text>
          <text class="section-title">
            最近战绩
          </text>
        </view>
      </view>
      
      <view class="recent-list">
        <view
          v-for="game in recentGames"
          :key="game.gameId"
          class="recent-item"
        >
          <view
            class="result-badge"
            :class="game.isWin ? 'win' : 'lose'"
          >
            <text>{{ game.isWin ? '胜' : '负' }}</text>
          </view>
          <view class="recent-content">
            <view class="recent-header">
              <text class="recent-mode">
                {{ game.modeText }}
              </text>
              <text class="recent-time">
                {{ game.timeText }}
              </text>
            </view>
            <text class="recent-score">
              {{ game.scoreText }}
            </text>
          </view>
        </view>
      </view>
    </view>

    <view
      v-if="totalGames === 0"
      class="empty-state"
    >
      <view class="empty-illustration">
        <view class="empty-icon-wrapper">
          <text class="empty-icon">
            📊
          </text>
        </view>
        <view class="empty-chart">
          <view class="chart-bar" />
          <view class="chart-bar" />
          <view class="chart-bar" />
        </view>
      </view>
      <text class="empty-title">
        暂无统计数据
      </text>
      <text class="empty-subtitle">
        完成游戏后会自动统计
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useStatsStore } from '@/stores/stats'

const statsStore = useStatsStore()

const rankType = ref<'winRate' | 'wins' | 'streak'>('winRate')

const totalGames = computed(() => statsStore.totalGames)
const totalRounds = computed(() => statsStore.totalRounds)
const totalPlayers = computed(() => statsStore.totalPlayers)
const playerRankings = computed(() => {
  const rankings = statsStore.getPlayerRankings(rankType.value)
  
  if (rankType.value === 'winRate') {
    return rankings.map(item => ({
      ...item,
      displayValue: `${item.winRate}%`,
      displayLabel: '胜率'
    }))
  } else if (rankType.value === 'wins') {
    return rankings.map(item => ({
      ...item,
      displayValue: `${item.wins}`,
      displayLabel: '胜场'
    }))
  } else {
    return rankings.map(item => ({
      ...item,
      displayValue: `${item.maxWinStreak}`,
      displayLabel: '连胜'
    }))
  }
})
const bestTeams = computed(() => statsStore.getBestTeams())
const recentGames = computed(() => statsStore.getRecentGames())

onMounted(() => {
  statsStore.loadStats()
})

function setRankType(type: 'winRate' | 'wins' | 'streak') {
  rankType.value = type
}

function getAvatarColor(index: number): string {
  const colors = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #E74C3C 0%, #C0392B 100%)',
    'linear-gradient(135deg, #4A90D9 0%, #2E86AB 100%)',
    'linear-gradient(135deg, #27AE60 0%, #1E8449 100%)',
    'linear-gradient(135deg, #F39C12 0%, #E67E22 100%)',
  ]
  return colors[index % colors.length]
}
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';
@import '@/styles/mixins.scss';

.stats-container {
  min-height: 100vh;
  padding: $spacing-lg;
  padding-bottom: calc($spacing-3xl + env(safe-area-inset-bottom));
}

// 总览区域
.overview-section {
  @include card(0);
  background: $gradient-primary;
  overflow: hidden;
  margin-bottom: $spacing-lg;
}

.overview-header {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  padding: $spacing-xl;
  padding-bottom: $spacing-lg;
}

.header-icon {
  font-size: 40rpx;
}

.header-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-semibold;
  color: $color-text-white;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: $spacing-md;
  padding: 0 $spacing-xl $spacing-xl;
}

.stat-card {
  @include flex-column;
  align-items: center;
  padding: $spacing-lg;
  background: rgba(255, 255, 255, 0.15);
  border-radius: $radius-xl;
  backdrop-filter: blur(10px);
}

.stat-icon-wrapper {
  width: 64rpx;
  height: 64rpx;
  border-radius: $radius-lg;
  @include flex-center;
  margin-bottom: $spacing-sm;
  
  &.games {
    background: rgba(255, 255, 255, 0.2);
  }
  
  &.rounds {
    background: rgba(255, 255, 255, 0.2);
  }
  
  &.players {
    background: rgba(255, 255, 255, 0.2);
  }
}

.stat-icon {
  font-size: 32rpx;
}

.stat-value {
  font-size: $font-size-2xl;
  font-weight: $font-weight-bold;
  color: $color-text-white;
}

.stat-label {
  font-size: $font-size-xs;
  color: rgba(255, 255, 255, 0.8);
  margin-top: $spacing-xs;
}

// 排行榜区域
.ranking-section {
  @include card($spacing-xl);
  margin-bottom: $spacing-lg;
}

.section-header {
  margin-bottom: $spacing-lg;
}

.section-title-group {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
}

.section-icon {
  font-size: 32rpx;
}

.section-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $color-text-primary;
}

.ranking-tabs {
  display: flex;
  gap: $spacing-sm;
  margin-bottom: $spacing-lg;
}

.tab-item {
  flex: 1;
  @include flex-center;
  gap: $spacing-xs;
  padding: $spacing-md 0;
  background: $color-bg-card-hover;
  border-radius: $radius-lg;
  transition: all $duration-normal $ease-out;
  
  &.active {
    background: $gradient-primary;
    
    .tab-icon,
    .tab-text {
      color: $color-text-white;
    }
  }
}

.tab-icon {
  font-size: 24rpx;
}

.tab-text {
  font-size: $font-size-sm;
  color: $color-text-secondary;
  font-weight: $font-weight-medium;
}

.ranking-list {
  @include flex-column;
  gap: $spacing-md;
}

.ranking-item {
  display: flex;
  align-items: center;
  padding: $spacing-lg;
  background: $color-bg-card-hover;
  border-radius: $radius-xl;
  transition: all $duration-normal $ease-out;
  
  &:active {
    background: $color-border-light;
  }
}

.rank-badge {
  width: 64rpx;
  height: 64rpx;
  @include flex-center;
  margin-right: $spacing-md;
  border-radius: $radius-lg;
  background: $color-border;
  
  &.top {
    background: transparent;
  }
  
  &.gold {
    .rank-medal {
      font-size: 48rpx;
    }
  }
  
  &.silver {
    .rank-medal {
      font-size: 44rpx;
    }
  }
  
  &.bronze {
    .rank-medal {
      font-size: 40rpx;
    }
  }
}

.rank-medal {
  font-size: 36rpx;
}

.rank-num {
  font-size: $font-size-md;
  font-weight: $font-weight-bold;
  color: $color-text-secondary;
}

.player-info {
  flex: 1;
  display: flex;
  align-items: center;
}

.player-avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: $radius-lg;
  @include flex-center;
  margin-right: $spacing-md;
}

.avatar-text {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $color-text-white;
}

.player-details {
  @include flex-column;
  gap: $spacing-xs;
}

.player-name {
  font-size: $font-size-base;
  font-weight: $font-weight-semibold;
  color: $color-text-primary;
}

.player-games {
  font-size: $font-size-xs;
  color: $color-text-tertiary;
}

.rank-value {
  @include flex-column;
  align-items: flex-end;
  gap: $spacing-xs;
}

.value-num {
  font-size: $font-size-xl;
  font-weight: $font-weight-bold;
  @include gradient-text($gradient-primary);
}

.value-label {
  font-size: $font-size-xs;
  color: $color-text-tertiary;
}

// 最佳搭档
.teams-section {
  @include card($spacing-xl);
  margin-bottom: $spacing-lg;
}

.teams-list {
  @include flex-column;
  gap: $spacing-md;
}

.team-item {
  display: flex;
  align-items: center;
  padding: $spacing-lg;
  background: $color-bg-card-hover;
  border-radius: $radius-xl;
}

.team-rank {
  width: 56rpx;
  height: 56rpx;
  @include flex-center;
  background: $color-border;
  border-radius: $radius-lg;
  margin-right: $spacing-lg;
  font-size: $font-size-base;
  font-weight: $font-weight-bold;
  color: $color-text-secondary;
  
  &.top {
    background: $gradient-primary;
    color: $color-text-white;
  }
}

.team-content {
  flex: 1;
}

.team-players {
  margin-bottom: $spacing-sm;
}

.players-text {
  font-size: $font-size-base;
  font-weight: $font-weight-semibold;
  color: $color-text-primary;
}

.team-stats {
  display: flex;
  gap: $spacing-sm;
}

.stat-badge {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  padding: $spacing-xs $spacing-sm;
  border-radius: $radius-sm;
  
  &.wins {
    background: rgba($color-success, 0.15);
    
    .badge-icon,
    .badge-value {
      color: $color-success;
    }
  }
  
  &.rate {
    background: rgba($color-primary, 0.15);
    
    .badge-icon,
    .badge-value {
      color: $color-primary;
    }
  }
}

.badge-icon {
  font-size: 20rpx;
}

.badge-value {
  font-size: $font-size-xs;
  font-weight: $font-weight-medium;
}

// 最近战绩
.recent-section {
  @include card($spacing-xl);
  margin-bottom: $spacing-lg;
}

.recent-list {
  @include flex-column;
  gap: $spacing-md;
}

.recent-item {
  display: flex;
  align-items: center;
  padding: $spacing-lg;
  background: $color-bg-card-hover;
  border-radius: $radius-xl;
}

.result-badge {
  width: 56rpx;
  height: 56rpx;
  @include flex-center;
  border-radius: $radius-lg;
  margin-right: $spacing-lg;
  font-size: $font-size-sm;
  font-weight: $font-weight-bold;
  
  &.win {
    background: rgba($color-success, 0.15);
    color: $color-success;
  }
  
  &.lose {
    background: rgba($color-danger, 0.15);
    color: $color-danger;
  }
}

.recent-content {
  flex: 1;
}

.recent-header {
  @include flex-between;
  margin-bottom: $spacing-xs;
}

.recent-mode {
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
  color: $color-text-primary;
}

.recent-time {
  font-size: $font-size-xs;
  color: $color-text-tertiary;
}

.recent-score {
  font-size: $font-size-xs;
  color: $color-text-secondary;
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

.empty-chart {
  position: absolute;
  bottom: -10rpx;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: flex-end;
  gap: $spacing-xs;
}

.chart-bar {
  width: 16rpx;
  background: $color-primary;
  border-radius: $radius-sm;
  
  &:nth-child(1) {
    height: 32rpx;
    opacity: 0.5;
  }
  
  &:nth-child(2) {
    height: 48rpx;
    opacity: 0.7;
  }
  
  &:nth-child(3) {
    height: 40rpx;
    opacity: 0.6;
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
}
</style>
