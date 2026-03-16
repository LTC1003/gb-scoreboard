<template>
  <view class="page-container">
    <view class="header-section">
      <view class="logo-wrapper">
        <text class="logo-icon">
          🃏
        </text>
        <view class="logo-content">
          <text class="logo-title">
            掼蛋积分器
          </text>
          <text class="logo-subtitle">
            简单 · 专业 · 好用
          </text>
        </view>
      </view>
    </view>

    <nut-cell-group
      title="选择游戏模式"
      class="mode-section"
    >
      <nut-grid
        :column-num="1"
        :border="false"
      >
        <nut-grid-item 
          v-for="mode in gameModes" 
          :key="mode.value"
          @click="selectMode(mode.value)"
        >
          <view
            class="mode-card"
            :class="{ active: currentMode === mode.value }"
          >
            <view class="mode-left">
              <text class="mode-icon">
                {{ mode.icon }}
              </text>
              <view class="mode-info">
                <text class="mode-name">
                  {{ mode.name }}
                </text>
                <text class="mode-desc">
                  {{ mode.desc }}
                </text>
              </view>
            </view>
            <text
              v-if="currentMode === mode.value"
              class="mode-check"
            >
              ✓
            </text>
          </view>
        </nut-grid-item>
      </nut-grid>
    </nut-cell-group>

    <view
      v-if="hasCurrentGame"
      class="continue-section"
    >
      <nut-cell-group title="继续游戏">
        <nut-cell
          :title="gameModeText"
          :sub-title="currentGameTime"
          is-link
          @click="continueGame"
        >
          <template #icon>
            <text class="cell-icon">
              ⚡
            </text>
          </template>
          <template #link>
            <view class="score-preview">
              <text class="score red">
                {{ currentGame?.redLevel }}
              </text>
              <text class="score-divider">
                :
              </text>
              <text class="score blue">
                {{ currentGame?.blueLevel }}
              </text>
            </view>
          </template>
        </nut-cell>
      </nut-cell-group>
    </view>

    <view class="action-section">
      <nut-button
        type="primary"
        block
        size="large"
        @click="startNewGame"
      >
        <text class="btn-icon">
          🚀
        </text>
        <text>开始新游戏</text>
      </nut-button>
      <nut-button
        plain
        block
        size="large"
        @click="goToHistory"
      >
        <text class="btn-icon">
          📊
        </text>
        <text>查看历史记录</text>
      </nut-button>
    </view>

    <nut-cell-group
      title="升级规则"
      class="rules-section"
    >
      <nut-cell 
        v-for="rule in upgradeRules" 
        :key="rule.type"
        :title="rule.title"
        :sub-title="rule.subtitle"
      >
        <template #icon>
          <nut-tag
            :type="rule.tagType"
            plain
          >
            {{ rule.badge }}
          </nut-tag>
        </template>
        <template #link>
          <text class="rule-value">
            {{ rule.value }}
          </text>
        </template>
      </nut-cell>
    </nut-cell-group>

    <view class="footer-section">
      <text class="footer-text">
        掼蛋积分器 v1.0.0
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import { useGameStore } from '@/stores/game'

const gameStore = useGameStore()

const currentMode = ref<string>('standard4')

const gameModes = [
  { value: 'standard4', name: '标准4人', desc: '红蓝对战 · 升级制', icon: '🎯' },
  { value: 'three', name: '三人掼蛋', desc: '个人积分制', icon: '🎲' },
  { value: 'six', name: '六人团团转', desc: '两桌总分累加', icon: '🎪' }
]

const upgradeRules = [
  { type: 'double', badge: '双上', title: '1、2名同队', subtitle: '同队包揽前两名', value: '升3级', tagType: 'warning' },
  { type: 'one-three', badge: '1-3', title: '1、3名同队', subtitle: '第一名和第三名同队', value: '升2级', tagType: 'primary' },
  { type: 'one-four', badge: '1-4', title: '1、4名同队', subtitle: '第一名和第四名同队', value: '升1级', tagType: 'info' }
]

const modeTexts: Record<string, string> = {
  'standard4': '标准4人',
  'three': '三人掼蛋',
  'six': '六人团团转'
}

const hasCurrentGame = computed(() => gameStore.hasCurrentGame)
const currentGame = computed(() => gameStore.currentGame)

const gameModeText = computed(() => {
  return modeTexts[currentGame.value?.mode || 'standard4'] || '标准4人'
})

const currentGameTime = computed(() => {
  if (!currentGame.value?.startTime) return ''
  return formatTime(currentGame.value.startTime)
})

function formatTime(timestamp: number): string {
  const date = new Date(timestamp)
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours().toString().padStart(2, '0')
  const minute = date.getMinutes().toString().padStart(2, '0')
  return `${month}月${day}日 ${hour}:${minute}`
}

function selectMode(mode: string) {
  currentMode.value = mode
}

function startNewGame() {
  const mode = currentMode.value
  
  if (hasCurrentGame.value) {
    Taro.showModal({
      title: '提示',
      content: '当前有未完成的游戏，开始新游戏将清除当前进度，是否继续？',
      confirmText: '继续',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          navigateToGame(mode, true)
        }
      }
    })
  } else {
    navigateToGame(mode, true)
  }
}

function navigateToGame(mode: string, isNew: boolean) {
  Taro.navigateTo({
    url: `/pages/game/index?mode=${mode}&new=${isNew}`
  })
}

function continueGame() {
  if (currentGame.value) {
    Taro.navigateTo({
      url: `/pages/game/index?mode=${currentGame.value.mode}`
    })
  }
}

function goToHistory() {
  Taro.switchTab({
    url: '/pages/history/index'
  })
}

onMounted(() => {
  gameStore.loadCurrentGame()
})
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.page-container {
  min-height: 100vh;
  padding: $spacing-lg;
  padding-bottom: calc($spacing-3xl + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, #F0F4F8 0%, #FFFFFF 50%, #F8FAFC 100%);
}

.header-section {
  padding: $spacing-xl 0 $spacing-2xl;
  text-align: center;
}

.logo-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $spacing-md;
}

.logo-icon {
  font-size: 80rpx;
  filter: drop-shadow(0 8rpx 16rpx rgba(74, 144, 217, 0.3));
}

.logo-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.logo-title {
  font-size: 52rpx;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: 4rpx;
}

.logo-subtitle {
  font-size: $font-size-sm;
  color: $color-text-tertiary;
  margin-top: $spacing-xs;
  letter-spacing: 8rpx;
}

.mode-section {
  margin-bottom: $spacing-lg;
}

.mode-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: $spacing-lg;
  background: #fff;
  border-radius: $radius-xl;
  border: 3rpx solid $color-border;
  transition: all 0.3s ease;
  
  &.active {
    background: linear-gradient(135deg, #EBF4FF 0%, #E0EFFF 100%);
    border-color: $color-primary;
    box-shadow: 0 8rpx 24rpx rgba(74, 144, 217, 0.15);
  }
}

.mode-left {
  display: flex;
  align-items: center;
  gap: $spacing-md;
}

.mode-icon {
  font-size: 44rpx;
}

.mode-info {
  display: flex;
  flex-direction: column;
}

.mode-name {
  font-size: $font-size-md;
  font-weight: 600;
  color: $color-text-primary;
}

.mode-desc {
  font-size: $font-size-sm;
  color: $color-text-tertiary;
  margin-top: $spacing-xs;
}

.continue-section {
  margin-bottom: $spacing-lg;
}

.cell-icon {
  font-size: 32rpx;
  margin-right: $spacing-sm;
}

.score-preview {
  display: flex;
  align-items: center;
}

.score {
  font-size: $font-size-xl;
  font-weight: 700;
  
  &.red {
    color: $color-red-team;
  }
  
  &.blue {
    color: $color-blue-team;
  }
}

.score-divider {
  font-size: $font-size-base;
  color: $color-text-tertiary;
  margin: 0 $spacing-sm;
}

.action-section {
  display: flex;
  flex-direction: column;
  gap: $spacing-md;
  margin-bottom: $spacing-lg;
}

.btn-icon {
  font-size: 32rpx;
  margin-right: $spacing-sm;
}

.rules-section {
  margin-bottom: $spacing-lg;
}

.rule-value {
  font-size: $font-size-base;
  font-weight: 600;
  color: $color-primary;
}

.footer-section {
  text-align: center;
  padding: $spacing-xl 0;
}

.footer-text {
  font-size: $font-size-xs;
  color: $color-text-tertiary;
}
</style>
