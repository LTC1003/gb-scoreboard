<template>
  <view
    class="player-card"
    :class="teamClass"
  >
    <view class="player-label">
      <text
        class="team-badge"
        :class="player.team"
      >
        {{ player.team === 'red' ? '红' : '蓝' }}
      </text>
      <text class="player-id">
        玩家{{ player.id }}
      </text>
    </view>
    <input
      v-if="editable"
      class="input-field"
      :placeholder="placeholder"
      :value="player.name"
      @input="onInput"
    >
    <view
      v-else
      class="player-name"
    >
      <text>{{ player.name || `玩家${player.id}` }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type PlayerType = {
  id: number
  name: string
  team: string
}

type PropsType = {
  player: PlayerType
  editable?: boolean
  placeholder?: string
}

const props = withDefaults(defineProps<PropsType>(), {
  editable: false,
  placeholder: '输入玩家名称'
})

const emit = defineEmits<{
  (e: 'update', id: number, name: string): void
}>()

const teamClass = computed(() => {
  return props.player.team === 'red' ? 'team-red' : 'team-blue'
})

function onInput(e: any) {
  emit('update', props.player.id, e.detail.value)
}
</script>

<style lang="scss" scoped>
.player-card {
  display: flex;
  align-items: center;
  padding: 16px;
  border-radius: 12px;
  
  &.team-red {
    background-color: #fff5f5;
  }
  
  &.team-blue {
    background-color: #f0f7ff;
  }
}

.player-label {
  display: flex;
  align-items: center;
  width: 140px;
  font-size: 28px;
  color: #666;
}

.team-badge {
  font-size: 22px;
  padding: 4px 12px;
  border-radius: 8px;
  margin-right: 10px;
  color: #fff;
  
  &.red {
    background-color: #e74c3c;
  }
  
  &.blue {
    background-color: #4A90D9;
  }
}

.player-id {
  font-size: 28px;
}

.player-name {
  flex: 1;
  font-size: 30px;
  font-weight: 600;
  color: #333;
}

.input-field {
  flex: 1;
  background-color: #f8f8f8;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 20px 24px;
  font-size: 30px;
  color: #333;
}
</style>
