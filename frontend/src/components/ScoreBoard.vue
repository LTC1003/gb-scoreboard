<template>
  <view class="score-board">
    <view class="team-score team-red">
      <view class="team-name">
        红队
      </view>
      <view class="level-display">
        <text class="level-number">
          {{ redLevel }}
        </text>
        <text class="level-label">
          级
        </text>
      </view>
      <view class="team-players">
        <text
          v-for="player in redPlayers"
          :key="player.id"
          class="player-tag"
        >
          {{ player.name || `玩家${player.id}` }}
        </text>
      </view>
    </view>
    
    <view class="score-divider">
      <text class="vs-text">
        VS
      </text>
    </view>
    
    <view class="team-score team-blue">
      <view class="team-name">
        蓝队
      </view>
      <view class="level-display">
        <text class="level-number">
          {{ blueLevel }}
        </text>
        <text class="level-label">
          级
        </text>
      </view>
      <view class="team-players">
        <text
          v-for="player in bluePlayers"
          :key="player.id"
          class="player-tag"
        >
          {{ player.name || `玩家${player.id}` }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
type Player = {
  id: number
  name: string
  team: string
}

type PropsType = {
  redLevel: string | number
  blueLevel: string | number
  redPlayers: Player[]
  bluePlayers: Player[]
}

defineProps<PropsType>()
</script>

<style lang="scss" scoped>
.score-board {
  display: flex;
  align-items: stretch;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  margin: -20px -20px 20px -20px;
  padding: 30px 20px;
}

.team-score {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
}

.team-name {
  font-size: 28px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 10px;
}

.level-display {
  display: flex;
  align-items: baseline;
  margin-bottom: 16px;
}

.level-number {
  font-size: 72px;
  font-weight: 700;
  color: #fff;
}

.level-label {
  font-size: 24px;
  color: rgba(255, 255, 255, 0.8);
  margin-left: 8px;
}

.team-players {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.player-tag {
  font-size: 24px;
  color: rgba(255, 255, 255, 0.9);
  background-color: rgba(255, 255, 255, 0.2);
  padding: 6px 16px;
  border-radius: 20px;
}

.score-divider {
  display: flex;
  align-items: center;
  padding: 0 20px;
}

.vs-text {
  font-size: 32px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.7);
}
</style>
