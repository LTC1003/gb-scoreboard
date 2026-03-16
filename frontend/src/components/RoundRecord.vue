<template>
  <view class="round-record">
    <view class="round-header">
      <text class="round-num">
        第{{ round.roundNum }}局
      </text>
      <text
        class="round-result"
        :class="round.winningTeam"
      >
        {{ round.resultText }}
      </text>
    </view>
    <view class="round-detail">
      <text class="detail-text">
        名次: {{ round.rankingText }}
      </text>
      <text class="detail-text">
        升级: 红+{{ round.redUpgrade }} 蓝+{{ round.blueUpgrade }}
      </text>
    </view>
    <view
      v-if="round.tribute"
      class="round-tribute"
    >
      <text class="tribute-text">
        进贡: {{ formatTribute(round.tribute) }}
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
type Round = {
  roundNum: number
  rankingText: string
  redUpgrade: number
  blueUpgrade: number
  winningTeam: string
  resultText: string
  tribute?: any
}

type PropsType = {
  round: Round
}

defineProps<PropsType>()

function formatTribute(tribute: any): string {
  if (!tribute) return ''
  if (Array.isArray(tribute)) {
    return tribute.map(t => `${t.from.name}→${t.to.name}`).join(', ')
  }
  return `${tribute.from?.name || ''}→${tribute.to?.name || ''}`
}
</script>

<style lang="scss" scoped>
.round-record {
  background-color: #f8f9fa;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
}

.round-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.round-num {
  font-size: 28px;
  font-weight: 600;
  color: #333;
}

.round-result {
  font-size: 24px;
  padding: 4px 12px;
  border-radius: 8px;
  
  &.red {
    background-color: #ffebee;
    color: #e74c3c;
  }
  
  &.blue {
    background-color: #e3f2fd;
    color: #4A90D9;
  }
}

.round-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-text {
  font-size: 24px;
  color: #666;
}

.round-tribute {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #ddd;
}

.tribute-text {
  font-size: 22px;
  color: #999;
}
</style>
