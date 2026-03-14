# 掼蛋积分器

一个专业的掼蛋游戏积分记录工具，支持微信小程序、H5等多端运行。

## 项目结构

```
gb-scoreboard/
├── frontend/          # Taro + Vue3 前端项目
│   ├── src/
│   │   ├── api/       # API请求
│   │   ├── components/# 公共组件
│   │   ├── pages/     # 页面
│   │   ├── stores/    # Pinia状态管理
│   │   └── utils/     # 工具函数
│   └── ...
├── backend/           # Node.js + Express 后端项目
│   ├── src/
│   │   ├── database/  # 数据库
│   │   ├── routes/    # API路由
│   │   └── utils/     # 工具函数
│   └── ...
└── README.md
```

## 技术栈

### 前端
- **Taro 3.x** - 多端统一框架
- **Vue 3** - 渐进式JavaScript框架
- **Pinia** - Vue状态管理
- **TypeScript** - 类型支持
- **SCSS** - CSS预处理器

### 后端
- **Node.js** - 运行时环境
- **Express** - Web框架
- **SQLite** - 轻量级数据库
- **better-sqlite3** - SQLite驱动

## 功能特性

### 🎮 游戏模式
- **标准4人** - 红蓝两队对战，升级制
- **三人掼蛋** - 个人积分制
- **六人团团转** - 两桌总分累加

### 📊 计分规则
- **双上**（1、2名同队）：升3级
- **1、3名同队**：升2级
- **1、4名同队**：升1级

### 🎯 核心功能
- ✅ 实时计分与级数显示
- ✅ 进贡自动计算与提醒
- ✅ 历史记录查看
- ✅ 数据统计分析
- ✅ 玩家排行榜
- ✅ 最佳搭档统计
- ✅ 战绩分享

## 快速开始

### 前端

```bash
cd frontend

# 安装依赖
npm install

# 微信小程序开发
npm run dev:weapp

# H5开发
npm run dev:h5

# 构建
npm run build:weapp
npm run build:h5
```

### 后端

```bash
cd backend

# 安装依赖
npm install

# 开发模式
npm run dev

# 生产模式
npm start
```

## API 接口

### 认证
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/profile/:userId` - 获取用户信息

### 游戏
- `POST /api/game/create` - 创建游戏
- `GET /api/game/current/:userId` - 获取当前游戏
- `POST /api/game/round` - 记录对局
- `POST /api/game/undo/:gameId` - 撤销上一局
- `GET /api/game/history/:userId` - 历史记录

### 统计
- `GET /api/stats/overview/:userId` - 总体统计
- `GET /api/stats/rankings/:userId` - 玩家排行
- `GET /api/stats/teams/:userId` - 最佳搭档

## 数据库设计

### 主要表结构
- **users** - 用户表
- **games** - 游戏表
- **players** - 玩家表
- **rounds** - 对局表
- **game_levels** - 级数表
- **player_stats** - 玩家统计表

## 开发计划

- [ ] 语音输入名次
- [ ] 规则自定义
- [ ] 好友系统
- [ ] 排行榜
- [ ] 掼蛋技巧社区

## 许可证

MIT License
