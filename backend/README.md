# 掼蛋积分器 - 后端服务

基于 Node.js + Express + SQLite 的掼蛋积分器后端API服务。

## 技术栈

- **Node.js** - 运行时环境
- **Express** - Web框架
- **better-sqlite3** - SQLite数据库
- **uuid** - ID生成

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式运行
npm run dev

# 生产模式运行
npm start
```

## API 接口

### 认证相关

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/login | 用户登录/注册 |
| GET | /api/auth/profile/:userId | 获取用户信息 |
| PUT | /api/auth/profile/:userId | 更新用户信息 |

### 游戏相关

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/game/create | 创建新游戏 |
| GET | /api/game/current/:userId | 获取当前游戏 |
| POST | /api/game/round | 记录对局结果 |
| POST | /api/game/undo/:gameId | 撤销上一局 |
| POST | /api/game/end/:gameId | 结束游戏 |
| DELETE | /api/game/:gameId | 删除游戏 |
| GET | /api/game/history/:userId | 获取历史记录 |
| GET | /api/game/detail/:gameId | 获取游戏详情 |

### 统计相关

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/stats/overview/:userId | 总体统计 |
| GET | /api/stats/rankings/:userId | 玩家排行榜 |
| GET | /api/stats/teams/:userId | 最佳搭档 |
| GET | /api/stats/recent/:userId | 最近战绩 |

## 数据库结构

### users - 用户表
- id: 用户ID
- openid: 微信openid
- nickname: 昵称
- avatar: 头像

### games - 游戏表
- id: 游戏ID
- user_id: 用户ID
- mode: 游戏模式
- status: 状态
- winner: 获胜方
- start_time: 开始时间
- end_time: 结束时间

### players - 玩家表
- game_id: 游戏ID
- player_id: 玩家序号
- name: 玩家名称
- team: 队伍

### rounds - 对局表
- game_id: 游戏ID
- round_num: 局数
- rankings: 名次
- red_upgrade/blue_upgrade: 升级数
- tribute: 进贡信息

### game_levels - 级数表
- game_id: 游戏ID
- red_level/blue_level: 当前级数
