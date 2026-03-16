<template>
  <view class="record-container">
    <view class="instruction-banner">
      <view class="banner-content">
        <view class="banner-icon">
          🎯
        </view>
        <view class="banner-text">
          <text class="banner-title">
            请按名次顺序选择玩家
          </text>
          <text class="banner-hint">
            头游 → 二游 → 三游 → 四游
          </text>
        </view>
      </view>
      <view class="banner-decoration" />
    </view>

    <view class="rankings-section">
      <view class="section-label">
        <text class="label-text">
          排名顺序
        </text>
        <text class="label-count">
          {{ filledCount }}/{{ rankings.length }}
        </text>
      </view>
      
      <view class="rankings-list">
        <view 
          v-for="slot in rankings" 
          :key="slot.position"
          class="rank-card" 
          :class="{ filled: slot.player }"
        >
          <view class="rank-header">
            <view
              class="rank-badge"
              :class="`rank-${slot.position}`"
            >
              <text class="badge-num">
                {{ slot.position }}
              </text>
            </view>
            <view class="rank-info">
              <text class="rank-label">
                {{ slot.label }}
              </text>
              <text class="rank-icon">
                {{ slot.icon }}
              </text>
            </view>
          </view>
          
          <view
            v-if="slot.player"
            class="rank-player"
          >
            <view
              class="player-badge"
              :class="slot.player.team"
            >
              <text class="player-initial">
                {{ slot.player.name.charAt(0) }}
              </text>
            </view>
            <view class="player-details">
              <text class="player-name">
                {{ slot.player.name }}
              </text>
              <text class="player-team">
                {{ slot.player.team === 'red' ? '红队' : '蓝队' }}
              </text>
            </view>
            <view
              class="remove-btn"
              @tap="removePlayer(slot.position)"
            >
              <text>✕</text>
            </view>
          </view>
          
          <view
            v-else
            class="rank-empty"
          >
            <view class="empty-icon-wrapper">
              <text class="empty-icon">
                👆
              </text>
            </view>
            <text class="empty-text">
              点击下方玩家选择
            </text>
          </view>
        </view>
      </view>
    </view>

    <view class="players-section">
      <view class="section-label">
        <text class="label-text">
          选择玩家
        </text>
        <text class="label-hint">
          按完成顺序点击
        </text>
      </view>
      
      <view class="players-grid">
        <view 
          v-for="player in players" 
          :key="player.id"
          class="player-card" 
          :class="[player.team, { selected: player.selected, disabled: player.selected }]"
          @tap="selectPlayer(player.id)"
        >
          <view
            class="player-avatar"
            :class="player.team"
          >
            <text class="avatar-text">
              {{ player.name.charAt(0) }}
            </text>
          </view>
          <view class="player-info">
            <text class="player-name">
              {{ player.name }}
            </text>
            <view
              class="team-tag"
              :class="player.team"
            >
              <text>{{ player.team === 'red' ? '红队' : '蓝队' }}</text>
            </view>
          </view>
          <view
            v-if="player.selected"
            class="check-mark"
          >
            <text>✓</text>
          </view>
        </view>
      </view>
    </view>

    <view
      v-if="showPreview"
      class="preview-section"
    >
      <view class="preview-header">
        <view class="preview-icon">
          📊
        </view>
        <text class="preview-title">
          升级预览
        </text>
      </view>
      
      <view class="result-type-card">
        <text class="result-label">
          结果类型
        </text>
        <view class="result-badge">
          <text>{{ resultTypeText }}</text>
        </view>
      </view>
      
      <view class="preview-scores">
        <view class="score-card red">
          <view class="score-header">
            <view class="team-dot red" />
            <text class="team-name">
              红队
            </text>
          </view>
          <view class="score-body">
            <view class="level-display">
              <text class="level-num">
                {{ currentRedLevel }}
              </text>
              <text class="level-unit">
                级
              </text>
            </view>
            <view
              v-if="redUpgrade > 0"
              class="level-arrow"
            >
              <text>→</text>
            </view>
            <view
              v-if="redUpgrade > 0"
              class="level-display new"
            >
              <text class="level-num">
                {{ newRedLevel }}
              </text>
              <text class="level-unit">
                级
              </text>
            </view>
          </view>
          <view
            class="upgrade-badge"
            :class="{ positive: redUpgrade > 0 }"
          >
            <text>{{ redUpgrade > 0 ? `+${redUpgrade}级` : '不变' }}</text>
          </view>
        </view>
        
        <view class="vs-divider">
          <text>VS</text>
        </view>
        
        <view class="score-card blue">
          <view class="score-header">
            <view class="team-dot blue" />
            <text class="team-name">
              蓝队
            </text>
          </view>
          <view class="score-body">
            <view class="level-display">
              <text class="level-num">
                {{ currentBlueLevel }}
              </text>
              <text class="level-unit">
                级
              </text>
            </view>
            <view
              v-if="blueUpgrade > 0"
              class="level-arrow"
            >
              <text>→</text>
            </view>
            <view
              v-if="blueUpgrade > 0"
              class="level-display new"
            >
              <text class="level-num">
                {{ newBlueLevel }}
              </text>
              <text class="level-unit">
                级
              </text>
            </view>
          </view>
          <view
            class="upgrade-badge"
            :class="{ positive: blueUpgrade > 0 }"
          >
            <text>{{ blueUpgrade > 0 ? `+${blueUpgrade}级` : '不变' }}</text>
          </view>
        </view>
      </view>
      
      <view
        v-if="tributeInfo.length > 0"
        class="tribute-section"
      >
        <view class="tribute-header">
          <text class="tribute-icon">
            🎁
          </text>
          <text class="tribute-title">
            进贡提醒
          </text>
        </view>
        <view class="tribute-list">
          <view
            v-for="(tribute, index) in tributeInfo"
            :key="index"
            class="tribute-item"
          >
            <view class="tribute-from">
              <text class="tribute-name">
                {{ tribute.from.name }}
              </text>
            </view>
            <view class="tribute-arrow">
              <text>→</text>
            </view>
            <view class="tribute-to">
              <text class="tribute-name">
                {{ tribute.to.name }}
              </text>
            </view>
            <view
              class="tribute-type"
              :class="tribute.type"
            >
              <text>{{ tribute.type === 'main' ? '主贡' : '副贡' }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="action-area">
      <button
        class="confirm-btn"
        :class="{ active: canConfirm }"
        :disabled="!canConfirm"
        @tap="confirmResult"
      >
        <text class="btn-icon">
          ✅
        </text>
        <text class="btn-text">
          确认结果
        </text>
      </button>
      <button
        class="back-btn"
        @tap="goBack"
      >
        <text class="btn-icon">
          ←
        </text>
        <text class="btn-text">
          返回
        </text>
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Taro, { useRouter } from '@tarojs/taro'
import { useGameStore } from '@/stores/game'
import { calculateUpgrade, applyLevelUpgrade, calculateTribute, getResultTypeText } from '@/utils/calculator'

type Player = {
  id: number
  name: string
  team: string
  selected?: boolean
}

type RankSlot = {
  position: number
  label: string
  icon: string
  player: Player | null
}

const gameStore = useGameStore()
const router = useRouter()

const players = ref<Player[]>([])
const rankings = ref<RankSlot[]>([])
const currentRedLevel = ref<string | number>(2)
const currentBlueLevel = ref<string | number>(2)

const redUpgrade = ref(0)
const blueUpgrade = ref(0)
const newRedLevel = ref<string | number>(2)
const newBlueLevel = ref<string | number>(2)
const resultTypeText = ref('')
const tributeInfo = ref<any[]>([])
const showPreview = ref(false)

const canConfirm = computed(() => {
  return showPreview.value && rankings.value.every(r => r.player !== null)
})

const filledCount = computed(() => {
  return rankings.value.filter(r => r.player !== null).length
})

onMounted(() => {
  const mode = router.params.mode || 'standard4'
  const currentGame = gameStore.currentGame
  
  if (currentGame) {
    players.value = currentGame.players.map(p => ({
      ...p,
      selected: false
    }))
    
    currentRedLevel.value = currentGame.redLevel
    currentBlueLevel.value = currentGame.blueLevel
    
    let initialRankings: RankSlot[] = [
      { position: 1, label: '头游', icon: '🥇', player: null },
      { position: 2, label: '二游', icon: '🥈', player: null },
      { position: 3, label: '三游', icon: '🥉', player: null },
      { position: 4, label: '四游', icon: '4️⃣', player: null }
    ]
    
    if (mode === 'three') {
      initialRankings = initialRankings.slice(0, 3)
    } else if (mode === 'six') {
      initialRankings = [
        { position: 1, label: '头游', icon: '🥇', player: null },
        { position: 2, label: '二游', icon: '🥈', player: null },
        { position: 3, label: '三游', icon: '🥉', player: null },
        { position: 4, label: '四游', icon: '4️⃣', player: null },
        { position: 5, label: '五游', icon: '5️⃣', player: null },
        { position: 6, label: '六游', icon: '6️⃣', player: null }
      ]
    }
    
    rankings.value = initialRankings
  }
})

function selectPlayer(playerId: number) {
  const player = players.value.find(p => p.id === playerId)
  if (!player || player.selected) return
  
  const emptySlotIndex = rankings.value.findIndex(r => !r.player)
  if (emptySlotIndex === -1) return
  
  rankings.value[emptySlotIndex].player = { ...player }
  players.value = players.value.map(p => {
    if (p.id === playerId) {
      return { ...p, selected: true }
    }
    return p
  })
  
  checkAndCalculate()
}

function removePlayer(position: number) {
  const slotIndex = rankings.value.findIndex(r => r.position === position)
  if (slotIndex === -1) return
  
  const removedPlayer = rankings.value[slotIndex].player
  
  rankings.value[slotIndex].player = null
  
  for (let i = slotIndex + 1; i < rankings.value.length; i++) {
    if (rankings.value[i].player) {
      rankings.value[i - 1].player = rankings.value[i].player
      rankings.value[i].player = null
    }
  }
  
  if (removedPlayer) {
    players.value = players.value.map(p => {
      if (p.id === removedPlayer.id) {
        return { ...p, selected: false }
      }
      return p
    })
  }
  
  showPreview.value = false
}

function checkAndCalculate() {
  const allFilled = rankings.value.every(r => r.player !== null)
  
  if (!allFilled) {
    showPreview.value = false
    return
  }
  
  const playerIds = rankings.value.map(r => r.player?.id).filter((id): id is number => id !== undefined)
  const originalPlayers = gameStore.currentGame?.players || []
  const result = calculateUpgrade(originalPlayers, playerIds)
  
  redUpgrade.value = result.redUpgrade
  blueUpgrade.value = result.blueUpgrade
  newRedLevel.value = applyLevelUpgrade(currentRedLevel.value, result.redUpgrade)
  newBlueLevel.value = applyLevelUpgrade(currentBlueLevel.value, result.blueUpgrade)
  resultTypeText.value = getResultTypeText(result.resultType)
  
  tributeInfo.value = calculateTribute(playerIds, originalPlayers)
  
  showPreview.value = true
}

function confirmResult() {
  if (!canConfirm.value) return
  
  const playerIds = rankings.value.map(r => r.player?.id).filter((id): id is number => id !== undefined)
  
  gameStore.recordRound(playerIds, tributeInfo.value)
  
  Taro.showToast({
    title: '记录成功',
    icon: 'success'
  })
  
  setTimeout(() => {
    Taro.navigateBack()
  }, 1000)
}

function goBack() {
  Taro.navigateBack()
}
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';
@import '@/styles/mixins.scss';

.record-container {
  min-height: 100vh;
  padding: $spacing-lg;
  padding-bottom: calc($spacing-3xl + env(safe-area-inset-bottom));
}

// 指导横幅
.instruction-banner {
  @include card(0);
  background: $gradient-primary;
  overflow: hidden;
  position: relative;
  margin-bottom: $spacing-lg;
}

.banner-content {
  display: flex;
  align-items: center;
  padding: $spacing-xl;
  position: relative;
  z-index: 1;
}

.banner-icon {
  width: 80rpx;
  height: 80rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: $radius-lg;
  @include flex-center;
  font-size: 40rpx;
  margin-right: $spacing-lg;
}

.banner-text {
  flex: 1;
  @include flex-column;
  gap: $spacing-xs;
}

.banner-title {
  font-size: $font-size-md;
  font-weight: $font-weight-semibold;
  color: $color-text-white;
}

.banner-hint {
  font-size: $font-size-sm;
  color: rgba(255, 255, 255, 0.8);
}

.banner-decoration {
  position: absolute;
  right: -40rpx;
  bottom: -40rpx;
  width: 200rpx;
  height: 200rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
}

// 排名区域
.rankings-section {
  margin-bottom: $spacing-lg;
}

.section-label {
  @include flex-between;
  margin-bottom: $spacing-md;
}

.label-text {
  font-size: $font-size-base;
  font-weight: $font-weight-semibold;
  color: $color-text-primary;
}

.label-count {
  font-size: $font-size-sm;
  color: $color-text-white;
  background: $gradient-primary;
  padding: $spacing-xs $spacing-md;
  border-radius: $radius-full;
}

.label-hint {
  font-size: $font-size-sm;
  color: $color-text-tertiary;
}

.rankings-list {
  @include flex-column;
  gap: $spacing-md;
}

.rank-card {
  @include card($spacing-lg);
  border: 4rpx dashed $color-border;
  transition: all $duration-normal $ease-out;
  
  &.filled {
    border-style: solid;
    border-color: $color-primary;
    box-shadow: 0 4rpx 16rpx rgba($color-primary, 0.15);
  }
}

.rank-header {
  @include flex-between;
  margin-bottom: $spacing-md;
}

.rank-badge {
  width: 56rpx;
  height: 56rpx;
  border-radius: $radius-md;
  @include flex-center;
  
  &.rank-1 {
    background: $gradient-gold;
    box-shadow: 0 4rpx 12rpx rgba(243, 156, 18, 0.3);
  }
  
  &.rank-2 {
    background: linear-gradient(135deg, #BDC3C7 0%, #95A5A6 100%);
  }
  
  &.rank-3 {
    background: linear-gradient(135deg, #CD7F32 0%, #A0522D 100%);
  }
  
  &.rank-4, &.rank-5, &.rank-6 {
    background: linear-gradient(135deg, #7F8C8D 0%, #5D6D7E 100%);
  }
}

.badge-num {
  font-size: $font-size-md;
  font-weight: $font-weight-bold;
  color: $color-text-white;
}

.rank-info {
  @include flex-center;
  gap: $spacing-sm;
}

.rank-label {
  font-size: $font-size-base;
  font-weight: $font-weight-medium;
  color: $color-text-primary;
}

.rank-icon {
  font-size: 32rpx;
}

.rank-player {
  display: flex;
  align-items: center;
  padding: $spacing-md;
  background: $color-bg-card-hover;
  border-radius: $radius-lg;
}

.player-badge {
  width: 72rpx;
  height: 72rpx;
  border-radius: $radius-lg;
  @include flex-center;
  margin-right: $spacing-md;
  
  &.red {
    background: $gradient-red;
  }
  
  &.blue {
    background: $gradient-blue;
  }
}

.player-initial {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $color-text-white;
}

.player-details {
  flex: 1;
  @include flex-column;
  gap: $spacing-xs;
}

.player-name {
  font-size: $font-size-base;
  font-weight: $font-weight-semibold;
  color: $color-text-primary;
}

.player-team {
  font-size: $font-size-xs;
  color: $color-text-tertiary;
}

.remove-btn {
  width: 56rpx;
  height: 56rpx;
  background: $color-danger;
  border-radius: 50%;
  @include flex-center;
  color: $color-text-white;
  font-size: $font-size-sm;
  transition: transform $duration-fast $ease-out;
  
  &:active {
    transform: scale(0.9);
  }
}

.rank-empty {
  @include flex-column;
  align-items: center;
  padding: $spacing-lg 0;
}

.empty-icon-wrapper {
  width: 80rpx;
  height: 80rpx;
  background: $color-bg-card-hover;
  border-radius: 50%;
  @include flex-center;
  margin-bottom: $spacing-sm;
}

.empty-icon {
  font-size: 40rpx;
}

.empty-text {
  font-size: $font-size-sm;
  color: $color-text-tertiary;
}

// 玩家选择区域
.players-section {
  @include card($spacing-xl);
  margin-bottom: $spacing-lg;
}

.players-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: $spacing-md;
}

.player-card {
  display: flex;
  align-items: center;
  padding: $spacing-lg;
  background: $color-bg-card-hover;
  border-radius: $radius-xl;
  border: 4rpx solid $color-border;
  transition: all $duration-normal $ease-out;
  position: relative;
  
  &.red {
    border-color: rgba($color-red-team, 0.3);
    background: linear-gradient(135deg, rgba($color-red-team, 0.05) 0%, rgba($color-red-team, 0.02) 100%);
  }
  
  &.blue {
    border-color: rgba($color-blue-team, 0.3);
    background: linear-gradient(135deg, rgba($color-blue-team, 0.05) 0%, rgba($color-blue-team, 0.02) 100%);
  }
  
  &.selected {
    opacity: 0.5;
    
    .player-avatar {
      background: $color-border;
    }
  }
  
  &.disabled {
    pointer-events: none;
  }
  
  &:active:not(.disabled) {
    transform: scale(0.98);
  }
}

.player-avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: $radius-lg;
  @include flex-center;
  margin-right: $spacing-md;
  
  &.red {
    background: $gradient-red;
  }
  
  &.blue {
    background: $gradient-blue;
  }
}

.avatar-text {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $color-text-white;
}

.player-info {
  flex: 1;
  @include flex-column;
  gap: $spacing-xs;
}

.team-tag {
  display: inline-flex;
  padding: $spacing-xs $spacing-sm;
  border-radius: $radius-sm;
  font-size: $font-size-xs;
  width: fit-content;
  
  &.red {
    background: rgba($color-red-team, 0.15);
    color: $color-red-team;
  }
  
  &.blue {
    background: rgba($color-blue-team, 0.15);
    color: $color-blue-team;
  }
}

.check-mark {
  width: 48rpx;
  height: 48rpx;
  background: $color-success;
  border-radius: 50%;
  @include flex-center;
  color: $color-text-white;
  font-size: $font-size-sm;
  font-weight: $font-weight-bold;
}

// 预览区域
.preview-section {
  @include card($spacing-xl);
  background: linear-gradient(135deg, #E8F5E9 0%, #F1F8E9 100%);
  border-left: 8rpx solid $color-success;
  margin-bottom: $spacing-lg;
  animation: slideUp 0.3s ease-out;
}

.preview-header {
  @include flex-center;
  gap: $spacing-sm;
  margin-bottom: $spacing-lg;
}

.preview-icon {
  font-size: 40rpx;
}

.preview-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $color-text-primary;
}

.result-type-card {
  @include flex-between;
  padding: $spacing-lg;
  background: $color-bg-card;
  border-radius: $radius-lg;
  margin-bottom: $spacing-lg;
}

.result-label {
  font-size: $font-size-base;
  color: $color-text-secondary;
}

.result-badge {
  background: $gradient-success;
  color: $color-text-white;
  padding: $spacing-sm $spacing-lg;
  border-radius: $radius-full;
  font-size: $font-size-sm;
  font-weight: $font-weight-semibold;
}

.preview-scores {
  display: flex;
  align-items: center;
  gap: $spacing-md;
  margin-bottom: $spacing-lg;
}

.score-card {
  flex: 1;
  @include card($spacing-lg);
  @include flex-column;
  align-items: center;
  gap: $spacing-sm;
  
  &.red {
    background: linear-gradient(135deg, $color-red-team-light 0%, rgba($color-red-team, 0.1) 100%);
  }
  
  &.blue {
    background: linear-gradient(135deg, $color-blue-team-light 0%, rgba($color-blue-team, 0.1) 100%);
  }
}

.score-header {
  @include flex-center;
  gap: $spacing-sm;
}

.team-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  
  &.red {
    background: $color-red-team;
  }
  
  &.blue {
    background: $color-blue-team;
  }
}

.team-name {
  font-size: $font-size-sm;
  color: $color-text-secondary;
}

.score-body {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
}

.level-display {
  @include flex-center;
  gap: 4rpx;
  
  &.new {
    .level-num {
      color: $color-success;
    }
  }
}

.level-num {
  font-size: $font-size-2xl;
  font-weight: $font-weight-bold;
  color: $color-text-primary;
}

.level-unit {
  font-size: $font-size-sm;
  color: $color-text-tertiary;
}

.level-arrow {
  font-size: $font-size-lg;
  color: $color-text-tertiary;
}

.upgrade-badge {
  padding: $spacing-xs $spacing-md;
  border-radius: $radius-full;
  font-size: $font-size-xs;
  background: $color-border;
  color: $color-text-tertiary;
  
  &.positive {
    background: rgba($color-success, 0.15);
    color: $color-success;
  }
}

.vs-divider {
  width: 60rpx;
  height: 60rpx;
  background: $color-bg-card;
  border-radius: 50%;
  @include flex-center;
  font-size: $font-size-xs;
  font-weight: $font-weight-bold;
  color: $color-text-tertiary;
  box-shadow: $shadow-sm;
}

// 进贡区域
.tribute-section {
  padding-top: $spacing-lg;
  border-top: 2rpx dashed $color-border;
}

.tribute-header {
  @include flex-center;
  gap: $spacing-sm;
  margin-bottom: $spacing-md;
}

.tribute-icon {
  font-size: 32rpx;
}

.tribute-title {
  font-size: $font-size-base;
  font-weight: $font-weight-semibold;
  color: $color-text-primary;
}

.tribute-list {
  @include flex-column;
  gap: $spacing-sm;
}

.tribute-item {
  display: flex;
  align-items: center;
  padding: $spacing-md;
  background: $color-bg-card;
  border-radius: $radius-lg;
}

.tribute-from,
.tribute-to {
  flex: 1;
}

.tribute-name {
  font-size: $font-size-base;
  font-weight: $font-weight-medium;
  color: $color-text-primary;
}

.tribute-arrow {
  width: 48rpx;
  @include flex-center;
  color: $color-text-tertiary;
  font-size: $font-size-lg;
}

.tribute-type {
  padding: $spacing-xs $spacing-md;
  border-radius: $radius-sm;
  font-size: $font-size-xs;
  
  &.main {
    background: $gradient-gold;
    color: $color-text-white;
  }
  
  &.sub {
    background: $color-border;
    color: $color-text-secondary;
  }
}

// 操作区域
.action-area {
  @include flex-column;
  gap: $spacing-md;
  padding-top: $spacing-lg;
}

.confirm-btn,
.back-btn {
  width: 100%;
  @include button-base;
  gap: $spacing-sm;
  
  .btn-icon {
    font-size: 32rpx;
  }
}

.confirm-btn {
  background: $color-border;
  color: $color-text-tertiary;
  padding: $spacing-lg $spacing-2xl;
  
  &.active {
    @include button-primary;
  }
  
  &[disabled] {
    opacity: 0.6;
  }
}

.back-btn {
  @include button-secondary;
}
</style>
