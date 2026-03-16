<template>
  <view class="game-container">
    <ScoreBoard 
      :red-level="redLevel"
      :blue-level="blueLevel"
      :red-players="redPlayers"
      :blue-players="bluePlayers"
    />

    <view
      v-if="!playersSet"
      class="players-section"
    >
      <view class="section-header">
        <view class="section-icon">
          👥
        </view>
        <view class="section-title-group">
          <text class="section-title">
            设置玩家
          </text>
          <text class="section-subtitle">
            请输入所有玩家名称
          </text>
        </view>
      </view>
      
      <view class="player-inputs">
        <PlayerCard
          v-for="(player, index) in players"
          :key="player.id"
          :player="player"
          :editable="true"
          :index="index + 1"
          @update="onPlayerInput"
        />
      </view>
      
      <view class="confirm-btn-wrapper">
        <button
          class="confirm-btn"
          @tap="confirmPlayers"
        >
          <text class="btn-icon">
            🎮
          </text>
          <text class="btn-text">
            开始游戏
          </text>
        </button>
      </view>
    </view>

    <view
      v-if="playersSet"
      class="rounds-section"
    >
      <view class="section-header">
        <view class="section-title-group">
          <text class="section-title">
            对局记录
          </text>
          <view
            v-if="rounds.length > 0"
            class="round-badge"
          >
            <text>{{ rounds.length }}</text>
          </view>
        </view>
        <text
          v-if="rounds.length === 0"
          class="section-subtitle"
        >
          记录每一局的精彩对决
        </text>
      </view>
      
      <view
        v-if="rounds.length > 0"
        class="rounds-list"
      >
        <view 
          v-for="round in rounds" 
          :key="round.roundNum" 
          class="round-item"
        >
          <RoundRecord :round="round" />
        </view>
      </view>
      
      <view
        v-else
        class="empty-state"
      >
        <view class="empty-icon-wrapper">
          <text class="empty-icon">
            🎯
          </text>
        </view>
        <text class="empty-title">
          暂无对局记录
        </text>
        <text class="empty-hint">
          点击下方按钮记录第一局
        </text>
      </view>
    </view>

    <view
      v-if="playersSet && !gameEnded"
      class="action-area"
    >
      <button
        class="record-btn"
        @tap="recordRound"
      >
        <view class="record-btn-content">
          <text class="record-icon">
            ✍️
          </text>
          <view class="record-text-group">
            <text class="record-title">
              记录本局结果
            </text>
            <text class="record-subtitle">
              点击输入本局成绩
            </text>
          </view>
        </view>
        <view class="record-arrow">
          <text>›</text>
        </view>
      </button>
    </view>

    <view
      v-if="gameEnded"
      class="game-end-overlay"
    >
      <view class="game-end-card">
        <view class="confetti">
          🎉
        </view>
        <view class="winner-section">
          <view class="trophy-wrapper">
            <text class="trophy">
              🏆
            </text>
          </view>
          <text class="winner-label">
            恭喜
          </text>
          <text class="winner-team">
            {{ winnerTeam }}
          </text>
          <text class="winner-label">
            获得胜利！
          </text>
        </view>
        
        <view class="final-score-card">
          <view class="score-item red">
            <text class="score-label">
              红队
            </text>
            <text class="score-value">
              {{ redLevel }}级
            </text>
          </view>
          <view class="score-divider">
            <text>VS</text>
          </view>
          <view class="score-item blue">
            <text class="score-label">
              蓝队
            </text>
            <text class="score-value">
              {{ blueLevel }}级
            </text>
          </view>
        </view>
        
        <view class="end-actions">
          <button
            class="save-btn"
            @tap="saveAndEnd"
          >
            <text class="btn-icon">
              💾
            </text>
            <text>保存并结束</text>
          </button>
          <button
            class="share-btn"
            @tap="shareResult"
          >
            <text class="btn-icon">
              📤
            </text>
            <text>分享战绩</text>
          </button>
        </view>
      </view>
    </view>

    <view
      v-if="playersSet && !gameEnded"
      class="bottom-actions"
    >
      <button
        class="more-btn"
        @tap="showGameMenu"
      >
        <text class="more-icon">
          ⚙️
        </text>
        <text>更多操作</text>
      </button>
    </view>

    <view
      class="menu-overlay"
      :class="{ show: showMenu }"
      @tap="hideGameMenu"
    >
      <view
        class="menu-panel"
        :class="{ show: showMenu }"
        @tap.stop
      >
        <view class="menu-handle" />
        <view class="menu-header">
          <text class="menu-title">
            更多操作
          </text>
        </view>
        
        <view class="menu-list">
          <view
            class="menu-item"
            @tap="undoLastRound"
          >
            <view class="menu-icon-wrapper undo">
              <text class="menu-icon">
                ↩️
              </text>
            </view>
            <view class="menu-content">
              <text class="menu-label">
                撤销上一局
              </text>
              <text class="menu-desc">
                回退最近一局的记录
              </text>
            </view>
          </view>
          
          <view
            class="menu-item"
            @tap="editPlayers"
          >
            <view class="menu-icon-wrapper edit">
              <text class="menu-icon">
                ✏️
              </text>
            </view>
            <view class="menu-content">
              <text class="menu-label">
                修改玩家
              </text>
              <text class="menu-desc">
                更改玩家名称
              </text>
            </view>
          </view>
          
          <view
            class="menu-item danger"
            @tap="abandonGame"
          >
            <view class="menu-icon-wrapper danger">
              <text class="menu-icon">
                🚫
              </text>
            </view>
            <view class="menu-content">
              <text class="menu-label">
                放弃本局
              </text>
              <text class="menu-desc">
                结束当前游戏
              </text>
            </view>
          </view>
        </view>
        
        <button
          class="menu-cancel"
          @tap="hideGameMenu"
        >
          取消
        </button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Taro, { useRouter } from '@tarojs/taro'
import { useGameStore } from '@/stores/game'
import ScoreBoard from '@/components/ScoreBoard.vue'
import PlayerCard from '@/components/PlayerCard.vue'
import RoundRecord from '@/components/RoundRecord.vue'

type Player = {
  id: number
  name: string
  team: string
}

const gameStore = useGameStore()
const router = useRouter()

const players = ref<Player[]>([])
const playersSet = ref(false)
const showMenu = ref(false)

const redLevel = computed(() => gameStore.currentGame?.redLevel || 2)
const blueLevel = computed(() => gameStore.currentGame?.blueLevel || 2)
const redPlayers = computed(() => gameStore.redPlayers)
const bluePlayers = computed(() => gameStore.bluePlayers)
const rounds = computed(() => gameStore.currentGame?.rounds || [])
const gameEnded = computed(() => gameStore.isGameEnded)

const winnerTeam = computed(() => {
  return gameStore.currentGame?.winner === 'red' ? '红队' : '蓝队'
})

onMounted(() => {
  const { mode, new: isNew } = router.params
  
  if (isNew === 'true') {
    initNewGame(mode || 'standard4')
  } else {
    gameStore.loadCurrentGame()
    if (gameStore.currentGame) {
      players.value = gameStore.currentGame.players
      playersSet.value = true
    }
  }
})

function initNewGame(mode: string) {
  let initialPlayers: Player[] = []
  
  if (mode === 'standard4') {
    initialPlayers = [
      { id: 1, name: '', team: 'red' },
      { id: 2, name: '', team: 'blue' },
      { id: 3, name: '', team: 'red' },
      { id: 4, name: '', team: 'blue' }
    ]
  } else if (mode === 'three') {
    initialPlayers = [
      { id: 1, name: '', team: 'player1' },
      { id: 2, name: '', team: 'player2' },
      { id: 3, name: '', team: 'player3' }
    ]
  } else if (mode === 'six') {
    initialPlayers = [
      { id: 1, name: '', team: 'red' },
      { id: 2, name: '', team: 'blue' },
      { id: 3, name: '', team: 'red' },
      { id: 4, name: '', team: 'blue' },
      { id: 5, name: '', team: 'red' },
      { id: 6, name: '', team: 'blue' }
    ]
  }
  
  players.value = initialPlayers
  playersSet.value = false
}

function onPlayerInput(id: number, name: string) {
  players.value = players.value.map(p => {
    if (p.id === id) {
      return { ...p, name }
    }
    return p
  })
}

function confirmPlayers() {
  const hasEmptyName = players.value.some(p => !p.name.trim())
  
  if (hasEmptyName) {
    Taro.showToast({
      title: '请填写所有玩家名称',
      icon: 'none'
    })
    return
  }
  
  const mode = router.params.mode || 'standard4'
  gameStore.initNewGame(mode, players.value)
  playersSet.value = true
  
  Taro.showToast({
    title: '游戏开始',
    icon: 'success'
  })
}

function recordRound() {
  const mode = router.params.mode || 'standard4'
  Taro.navigateTo({
    url: `/pages/record/index?mode=${mode}`
  })
}

function showGameMenu() {
  showMenu.value = true
}

function hideGameMenu() {
  showMenu.value = false
}

function undoLastRound() {
  if (rounds.value.length === 0) {
    Taro.showToast({
      title: '没有可撤销的记录',
      icon: 'none'
    })
    hideGameMenu()
    return
  }
  
  Taro.showModal({
    title: '确认撤销',
    content: '确定要撤销上一局的记录吗？',
    success: (res) => {
      if (res.confirm) {
        gameStore.undoLastRound()
        Taro.showToast({
          title: '已撤销',
          icon: 'success'
        })
      }
    }
  })
  
  hideGameMenu()
}

function editPlayers() {
  playersSet.value = false
  hideGameMenu()
}

function abandonGame() {
  Taro.showModal({
    title: '放弃游戏',
    content: '确定要放弃当前游戏吗？此操作不可恢复。',
    confirmText: '放弃',
    confirmColor: '#e74c3c',
    success: (res) => {
      if (res.confirm) {
        gameStore.abandonGame()
        Taro.switchTab({
          url: '/pages/index/index'
        })
      }
    }
  })
  
  hideGameMenu()
}

function saveAndEnd() {
  const game = gameStore.endGame()
  if (game) {
    Taro.showToast({
      title: '已保存',
      icon: 'success'
    })
    
    setTimeout(() => {
      Taro.switchTab({
        url: '/pages/index/index'
      })
    }, 1500)
  }
}

function shareResult() {
  Taro.showShareMenu({
    withShareTicket: true,
    menus: ['shareAppMessage', 'shareTimeline']
  })
}
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';
@import '@/styles/mixins.scss';

.game-container {
  min-height: 100vh;
  padding: $spacing-lg;
  padding-bottom: calc($spacing-3xl + env(safe-area-inset-bottom));
}

// 通用区块样式
.players-section,
.rounds-section {
  @include card($spacing-xl);
  margin-bottom: $spacing-lg;
  animation: slideUp 0.4s ease-out;
}

.section-header {
  @include flex-between;
  margin-bottom: $spacing-lg;
}

.section-icon {
  width: 80rpx;
  height: 80rpx;
  background: linear-gradient(135deg, #EBF4FF 0%, #E0EFFF 100%);
  border-radius: $radius-lg;
  @include flex-center;
  font-size: 40rpx;
  margin-right: $spacing-md;
}

.section-title-group {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.section-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
  color: $color-text-primary;
  display: flex;
  align-items: center;
  gap: $spacing-sm;
}

.section-subtitle {
  font-size: $font-size-sm;
  color: $color-text-tertiary;
  margin-top: $spacing-xs;
}

// 玩家输入区域
.player-inputs {
  @include flex-column;
  gap: $spacing-md;
}

.confirm-btn-wrapper {
  margin-top: $spacing-xl;
}

.confirm-btn {
  width: 100%;
  @include button-primary;
  gap: $spacing-sm;
  
  .btn-icon {
    font-size: 40rpx;
  }
  
  .btn-text {
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
  }
}

// 对局记录区域
.round-badge {
  background: $gradient-primary;
  color: $color-text-white;
  font-size: $font-size-xs;
  font-weight: $font-weight-bold;
  padding: $spacing-xs $spacing-md;
  border-radius: $radius-full;
  min-width: 48rpx;
  @include flex-center;
}

.rounds-list {
  @include flex-column;
  gap: $spacing-md;
  max-height: 600rpx;
  overflow-y: auto;
  
  &::-webkit-scrollbar {
    width: 4rpx;
  }
  
  &::-webkit-scrollbar-thumb {
    background: $color-border;
    border-radius: $radius-full;
  }
}

.round-item {
  animation: slideUp 0.3s ease-out;
  animation-fill-mode: both;
  
  @for $i from 1 through 10 {
    &:nth-child(#{$i}) {
      animation-delay: #{$i * 0.05}s;
    }
  }
}

// 空状态
.empty-state {
  @include flex-column;
  align-items: center;
  padding: $spacing-3xl 0;
}

.empty-icon-wrapper {
  width: 160rpx;
  height: 160rpx;
  background: linear-gradient(135deg, #F0F4F8 0%, #E8ECF0 100%);
  border-radius: 50%;
  @include flex-center;
  margin-bottom: $spacing-lg;
}

.empty-icon {
  font-size: 72rpx;
}

.empty-title {
  font-size: $font-size-md;
  color: $color-text-secondary;
  font-weight: $font-weight-medium;
}

.empty-hint {
  font-size: $font-size-sm;
  color: $color-text-tertiary;
  margin-top: $spacing-sm;
}

// 记录按钮
.action-area {
  margin: $spacing-xl 0;
}

.record-btn {
  width: 100%;
  background: $color-bg-card;
  border-radius: $radius-xl;
  padding: $spacing-xl;
  @include flex-between;
  box-shadow: $shadow-lg;
  border: 2rpx solid $color-border-light;
  transition: all $duration-normal $ease-out;
  
  &:active {
    transform: scale(0.98);
    box-shadow: $shadow-md;
  }
}

.record-btn-content {
  display: flex;
  align-items: center;
  gap: $spacing-lg;
}

.record-icon {
  font-size: 56rpx;
}

.record-text-group {
  @include flex-column;
  gap: $spacing-xs;
}

.record-title {
  font-size: $font-size-md;
  font-weight: $font-weight-semibold;
  color: $color-text-primary;
}

.record-subtitle {
  font-size: $font-size-sm;
  color: $color-text-tertiary;
}

.record-arrow {
  width: 48rpx;
  height: 48rpx;
  background: $color-bg-card-hover;
  border-radius: 50%;
  @include flex-center;
  color: $color-text-tertiary;
  font-size: 32rpx;
  font-weight: $font-weight-bold;
}

// 游戏结束
.game-end-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 100;
  @include flex-center;
  padding: $spacing-xl;
  animation: fadeIn 0.3s ease-out;
}

.game-end-card {
  width: 100%;
  background: $color-bg-card;
  border-radius: $radius-2xl;
  padding: $spacing-3xl $spacing-xl;
  text-align: center;
  position: relative;
  overflow: hidden;
  animation: scaleIn 0.4s ease-out;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 200rpx;
    background: $gradient-primary;
    opacity: 0.1;
  }
}

.confetti {
  position: absolute;
  top: 20rpx;
  right: 30rpx;
  font-size: 48rpx;
  animation: bounce 1s ease-in-out infinite;
}

.winner-section {
  @include flex-column;
  align-items: center;
  position: relative;
  z-index: 1;
}

.trophy-wrapper {
  width: 160rpx;
  height: 160rpx;
  background: $gradient-gold;
  border-radius: 50%;
  @include flex-center;
  margin-bottom: $spacing-lg;
  box-shadow: 0 8rpx 32rpx rgba(243, 156, 18, 0.3);
  animation: pulse 2s ease-in-out infinite;
}

.trophy {
  font-size: 80rpx;
}

.winner-label {
  font-size: $font-size-base;
  color: $color-text-tertiary;
}

.winner-team {
  font-size: $font-size-3xl;
  font-weight: $font-weight-bold;
  @include gradient-text($gradient-primary);
  margin: $spacing-sm 0;
}

.final-score-card {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $spacing-lg;
  margin: $spacing-xl 0;
  padding: $spacing-lg;
  background: $color-bg-card-hover;
  border-radius: $radius-xl;
}

.score-item {
  @include flex-column;
  align-items: center;
  gap: $spacing-xs;
  min-width: 140rpx;
  
  &.red {
    .score-value {
      color: $color-red-team;
    }
  }
  
  &.blue {
    .score-value {
      color: $color-blue-team;
    }
  }
}

.score-label {
  font-size: $font-size-sm;
  color: $color-text-tertiary;
}

.score-value {
  font-size: $font-size-xl;
  font-weight: $font-weight-bold;
}

.score-divider {
  width: 60rpx;
  height: 60rpx;
  background: $color-border;
  border-radius: 50%;
  @include flex-center;
  font-size: $font-size-xs;
  font-weight: $font-weight-bold;
  color: $color-text-tertiary;
}

.end-actions {
  @include flex-column;
  gap: $spacing-md;
  margin-top: $spacing-xl;
}

.save-btn,
.share-btn {
  width: 100%;
  @include button-base;
  gap: $spacing-sm;
  
  .btn-icon {
    font-size: 32rpx;
  }
}

.save-btn {
  @include button-primary;
}

.share-btn {
  @include button-secondary;
}

// 底部操作
.bottom-actions {
  margin-top: $spacing-lg;
}

.more-btn {
  width: 100%;
  @include button-secondary;
  gap: $spacing-sm;
  
  .more-icon {
    font-size: 32rpx;
  }
}

// 菜单弹窗
.menu-overlay {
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

.menu-panel {
  width: 100%;
  background: $color-bg-card;
  border-radius: $radius-2xl $radius-2xl 0 0;
  padding: $spacing-lg $spacing-lg calc($spacing-lg + env(safe-area-inset-bottom));
  transform: translateY(100%);
  transition: transform $duration-normal $ease-out;
  
  &.show {
    transform: translateY(0);
  }
}

.menu-handle {
  width: 80rpx;
  height: 8rpx;
  background: $color-border;
  border-radius: $radius-full;
  margin: 0 auto $spacing-lg;
}

.menu-header {
  text-align: center;
  margin-bottom: $spacing-lg;
}

.menu-title {
  font-size: $font-size-md;
  font-weight: $font-weight-semibold;
  color: $color-text-primary;
}

.menu-list {
  @include flex-column;
  gap: $spacing-sm;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: $spacing-lg;
  background: $color-bg-card-hover;
  border-radius: $radius-xl;
  transition: all $duration-fast $ease-out;
  
  &:active {
    background: $color-border-light;
  }
  
  &.danger {
    .menu-label {
      color: $color-danger;
    }
  }
}

.menu-icon-wrapper {
  width: 80rpx;
  height: 80rpx;
  border-radius: $radius-lg;
  @include flex-center;
  margin-right: $spacing-lg;
  
  &.undo {
    background: linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 100%);
  }
  
  &.edit {
    background: linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%);
  }
  
  &.danger {
    background: linear-gradient(135deg, #FFEBEE 0%, #FFCDD2 100%);
  }
}

.menu-icon {
  font-size: 40rpx;
}

.menu-content {
  flex: 1;
  @include flex-column;
  gap: $spacing-xs;
}

.menu-label {
  font-size: $font-size-base;
  font-weight: $font-weight-medium;
  color: $color-text-primary;
}

.menu-desc {
  font-size: $font-size-sm;
  color: $color-text-tertiary;
}

.menu-cancel {
  width: 100%;
  margin-top: $spacing-lg;
  padding: $spacing-lg;
  background: $color-bg-card-hover;
  border-radius: $radius-xl;
  font-size: $font-size-md;
  color: $color-text-secondary;
  font-weight: $font-weight-medium;
  text-align: center;
  border: none;
  
  &:active {
    background: $color-border-light;
  }
}
</style>
