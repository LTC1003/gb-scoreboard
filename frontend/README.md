# 掼蛋积分器 - 前端

基于 Taro + Vue3 的掼蛋积分器跨端应用。

## 技术栈

- **Taro 3.x** - 跨端框架
- **Vue 3** - 前端框架
- **Pinia** - 状态管理
- **TypeScript** - 类型支持
- **SCSS** - 样式

## 支持平台

- 微信小程序
- H5
- 支付宝小程序
- 字节跳动小程序
- QQ小程序

## 快速开始

```bash
# 安装依赖
npm install

# 微信小程序开发
npm run dev:weapp

# H5开发
npm run dev:h5

# 构建生产版本
npm run build:weapp
npm run build:h5
```

## 项目结构

```
src/
├── app.ts              # 应用入口
├── app.config.ts       # 应用配置
├── app.scss            # 全局样式
├── components/         # 公共组件
│   ├── PlayerCard.vue  # 玩家卡片
│   ├── ScoreBoard.vue  # 计分板
│   └── RoundRecord.vue # 对局记录
├── pages/              # 页面
│   ├── index/          # 首页
│   ├── game/           # 游戏主界面
│   ├── record/         # 结果录入
│   ├── history/        # 历史记录
│   └── stats/          # 数据统计
├── stores/             # 状态管理
│   ├── game.ts         # 游戏状态
│   └── stats.ts        # 统计状态
└── utils/              # 工具函数
    ├── calculator.ts   # 计分算法
    └── storage.ts      # 本地存储
```

## 功能特性

### 1. 游戏模式
- 标准4人模式
- 三人掼蛋
- 六人团团转

### 2. 计分规则
- 双上（1、2名同队）：升3级
- 1、3名同队：升2级
- 1、4名同队：升1级

### 3. 进贡功能
- 自动计算进贡关系
- 主贡/副贡提醒

### 4. 数据统计
- 玩家排行榜（胜率/胜场/连胜）
- 最佳搭档
- 历史战绩
