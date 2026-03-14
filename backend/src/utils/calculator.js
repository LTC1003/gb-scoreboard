const LEVELS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']

function getLevelIndex(level) {
  if (level === 'A') return 12
  if (level === 'K') return 11
  if (level === 'Q') return 10
  if (level === 'J') return 9
  return parseInt(level) - 2
}

function getLevelFromIndex(index) {
  if (index >= 12) return 'A'
  if (index >= 11) return 'K'
  if (index >= 10) return 'Q'
  if (index >= 9) return 'J'
  return (index + 2).toString()
}

function calculateUpgrade(players, rankings) {
  const firstPlayer = players.find(p => p.player_id === rankings[0] || p.id === rankings[0])
  const secondPlayer = players.find(p => p.player_id === rankings[1] || p.id === rankings[1])
  const thirdPlayer = players.find(p => p.player_id === rankings[2] || p.id === rankings[2])
  const fourthPlayer = players.find(p => p.player_id === rankings[3] || p.id === rankings[3])
  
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

function applyLevelUpgrade(currentLevel, upgrade) {
  if (currentLevel === 'A' || currentLevel === '过A') {
    return currentLevel
  }
  
  const currentIndex = getLevelIndex(currentLevel)
  const newIndex = currentIndex + upgrade
  
  if (newIndex >= 12) {
    return 'A'
  }
  
  return getLevelFromIndex(newIndex)
}

function calculateTribute(rankings, players) {
  const fourthPlayer = players.find(p => p.player_id === rankings[3] || p.id === rankings[3])
  const firstPlayer = players.find(p => p.player_id === rankings[0] || p.id === rankings[0])
  const thirdPlayer = players.find(p => p.player_id === rankings[2] || p.id === rankings[2])
  const secondPlayer = players.find(p => p.player_id === rankings[1] || p.id === rankings[1])
  
  if (!fourthPlayer || !firstPlayer || !thirdPlayer || !secondPlayer) {
    return []
  }
  
  const tributes = []
  
  if (fourthPlayer.team !== firstPlayer.team) {
    tributes.push({
      from: { name: fourthPlayer.name, team: fourthPlayer.team },
      to: { name: firstPlayer.name, team: firstPlayer.team },
      type: 'main'
    })
  }
  
  if (thirdPlayer.team !== secondPlayer.team && rankings[2] !== rankings[3]) {
    tributes.push({
      from: { name: thirdPlayer.name, team: thirdPlayer.team },
      to: { name: secondPlayer.name, team: secondPlayer.team },
      type: 'secondary'
    })
  }
  
  return tributes
}

module.exports = {
  LEVELS,
  getLevelIndex,
  getLevelFromIndex,
  calculateUpgrade,
  applyLevelUpgrade,
  calculateTribute
}
