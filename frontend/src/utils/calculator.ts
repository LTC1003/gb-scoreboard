export const LEVELS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']

export interface Player {
  id: number
  name: string
  team: string
}

export interface UpgradeResult {
  redUpgrade: number
  blueUpgrade: number
  resultType: string
}

export interface GameEndResult {
  redWin: boolean
  blueWin: boolean
  needPassA: boolean
}

export interface Tribute {
  from: Player
  to: Player
  type: string
}

export function getLevelIndex(level: string | number): number {
  if (level === 'A') return 12
  if (level === 'K') return 11
  if (level === 'Q') return 10
  if (level === 'J') return 9
  return Number(level) - 2
}

export function getLevelFromIndex(index: number): string {
  if (index >= 12) return 'A'
  if (index >= 11) return 'K'
  if (index >= 10) return 'Q'
  if (index >= 9) return 'J'
  return (index + 2).toString()
}

export function calculateUpgrade(players: Player[], rankings: number[]): UpgradeResult {
  const firstPlayer = players.find(p => p.id === rankings[0])
  const secondPlayer = players.find(p => p.id === rankings[1])
  const thirdPlayer = players.find(p => p.id === rankings[2])
  const fourthPlayer = players.find(p => p.id === rankings[3])
  
  if (!firstPlayer || !secondPlayer || !thirdPlayer || !fourthPlayer) {
    return { redUpgrade: 0, blueUpgrade: 0, resultType: 'error' }
  }
  
  const firstTeam = firstPlayer.team
  const secondTeam = secondPlayer.team
  const thirdTeam = thirdPlayer.team
  
  let redUpgrade = 0
  let blueUpgrade = 0
  let resultType = ''
  
  if (firstTeam === secondTeam) {
    resultType = 'doubleUp'
    if (firstTeam === 'red') {
      redUpgrade = 3
    } else {
      blueUpgrade = 3
    }
  } else if (firstTeam === thirdTeam) {
    resultType = 'oneThree'
    if (firstTeam === 'red') {
      redUpgrade = 2
    } else {
      blueUpgrade = 2
    }
  } else {
    resultType = 'oneFour'
    if (firstTeam === 'red') {
      redUpgrade = 1
    } else {
      blueUpgrade = 1
    }
  }
  
  return { redUpgrade, blueUpgrade, resultType }
}

export function applyLevelUpgrade(currentLevel: string | number, upgrade: number): string {
  if (currentLevel === 'A' || currentLevel === '过A') {
    return String(currentLevel)
  }
  
  const currentIndex = getLevelIndex(currentLevel)
  const newIndex = currentIndex + upgrade
  
  if (newIndex >= 12) {
    return 'A'
  }
  
  return getLevelFromIndex(newIndex)
}

export function checkGameEnd(redLevel: string | number, blueLevel: string | number, passACondition: string): GameEndResult {
  const redIsA = redLevel === 'A' || redLevel === '过A'
  const blueIsA = blueLevel === 'A' || blueLevel === '过A'
  
  if (passACondition === 'doubleUp') {
    return {
      redWin: redLevel === '过A',
      blueWin: blueLevel === '过A',
      needPassA: redIsA || blueIsA
    }
  }
  
  return {
    redWin: redIsA && !blueIsA,
    blueWin: blueIsA && !redIsA,
    needPassA: false
  }
}

export function canPassA(level: string | number, rankings: number[], players: Player[], passACondition: string): boolean {
  if (level !== 'A') return false
  
  const firstPlayer = players.find(p => p.id === rankings[0])
  const secondPlayer = players.find(p => p.id === rankings[1])
  
  if (!firstPlayer || !secondPlayer) return false
  
  if (passACondition === 'doubleUp') {
    return firstPlayer.team === secondPlayer.team
  }
  
  return true
}

export function calculateTribute(rankings: number[], players: Player[]): Tribute[] {
  const fourthPlayer = players.find(p => p.id === rankings[3])
  const firstPlayer = players.find(p => p.id === rankings[0])
  const thirdPlayer = players.find(p => p.id === rankings[2])
  const secondPlayer = players.find(p => p.id === rankings[1])
  
  if (!fourthPlayer || !firstPlayer || !thirdPlayer || !secondPlayer) {
    return []
  }
  
  const tributes: Tribute[] = []
  
  if (fourthPlayer.team !== firstPlayer.team) {
    tributes.push({
      from: fourthPlayer,
      to: firstPlayer,
      type: 'main'
    })
  }
  
  if (thirdPlayer.team !== secondPlayer.team && rankings[2] !== rankings[3]) {
    tributes.push({
      from: thirdPlayer,
      to: secondPlayer,
      type: 'secondary'
    })
  }
  
  return tributes
}

export function calculateThreePlayerScore(rankings: number[]): Record<number, number> {
  const scores = [2, 0, -2]
  const result: Record<number, number> = {}
  
  rankings.forEach((playerId, index) => {
    result[playerId] = scores[index]
  })
  
  return result
}

export function formatLevel(level: string | number): string {
  if (level === '过A') return '过A'
  if (level === 'A') return 'A'
  return String(level)
}

export function getResultTypeText(resultType: string): string {
  const texts: Record<string, string> = {
    'doubleUp': '双上（升3级）',
    'oneThree': '1、3名同队（升2级）',
    'oneFour': '1、4名同队（升1级）',
    'error': '计算错误'
  }
  return texts[resultType] || '未知'
}

export default {
  LEVELS,
  getLevelIndex,
  getLevelFromIndex,
  calculateUpgrade,
  applyLevelUpgrade,
  checkGameEnd,
  canPassA,
  calculateTribute,
  calculateThreePlayerScore,
  formatLevel,
  getResultTypeText
}
