import Taro from '@tarojs/taro'

interface ShareOptions {
  winner: string
  redLevel: string | number
  blueLevel: string | number
  redPlayers: string
  bluePlayers: string
  rounds: number
  duration: string
}

export async function generateShareImage(options: ShareOptions): Promise<string> {
  const { winner, redLevel, blueLevel, redPlayers, bluePlayers, rounds, duration } = options
  
  const canvas = Taro.createOffscreenCanvas({
    type: '2d',
    width: 750,
    height: 1000
  })
  
  const ctx = canvas.getContext('2d')
  
  const gradient = ctx.createLinearGradient(0, 0, 750, 1000)
  gradient.addColorStop(0, '#667eea')
  gradient.addColorStop(1, '#764ba2')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 750, 1000)
  
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 48px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('掼蛋战报', 375, 80)
  
  ctx.font = '36px sans-serif'
  ctx.fillText(`${winner}获胜！`, 375, 140)
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.fillRect(50, 180, 650, 300)
  
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 40px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('红队', 200, 240)
  ctx.fillText('蓝队', 550, 240)
  
  ctx.font = 'bold 80px sans-serif'
  ctx.fillText(String(redLevel), 200, 340)
  ctx.fillText(String(blueLevel), 550, 340)
  
  ctx.font = '28px sans-serif'
  ctx.fillText(redPlayers, 200, 420)
  ctx.fillText(bluePlayers, 550, 420)
  
  ctx.fillStyle = '#ffffff'
  ctx.font = '32px sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText(`对局数: ${rounds}局`, 50, 540)
  ctx.fillText(`时长: ${duration}`, 50, 590)
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
  ctx.fillRect(50, 650, 650, 280)
  
  ctx.fillStyle = '#ffffff'
  ctx.font = '28px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('扫描二维码使用掼蛋积分器', 375, 980)
  
  const tempFilePath = `${Taro.env.USER_DATA_PATH}/share_${Date.now()}.png`
  
  return tempFilePath
}

export async function shareToFriends(options: ShareOptions) {
  try {
    const imagePath = await generateShareImage(options)
    
    return {
      title: `掼蛋战报：${options.winner}获胜！`,
      path: '/pages/index/index',
      imageUrl: imagePath
    }
  } catch (error) {
    console.error('生成分享图片失败:', error)
    
    return {
      title: `掼蛋战报：${options.winner}获胜！红队${options.redLevel}级 VS 蓝队${options.blueLevel}级`,
      path: '/pages/index/index'
    }
  }
}

export async function saveToAlbum(options: ShareOptions) {
  try {
    const imagePath = await generateShareImage(options)
    
    await Taro.saveImageToPhotosAlbum({
      filePath: imagePath
    })
    
    Taro.showToast({
      title: '已保存到相册',
      icon: 'success'
    })
    
    return true
  } catch (error) {
    console.error('保存到相册失败:', error)
    
    Taro.showToast({
      title: '保存失败',
      icon: 'error'
    })
    
    return false
  }
}

export default {
  generateShareImage,
  shareToFriends,
  saveToAlbum
}
