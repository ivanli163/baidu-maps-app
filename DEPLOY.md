# 部署指南

## ✅ 代码修复完成

所有发现的问题已修复：
- ✅ 修复 MapContainer.jsx 中的 BMapGL → BMap
- ✅ 修复 baiduMapServices.js 中的硬编码 localhost URL
- ✅ 修复 Cloudflare Worker 中的环境变量使用
- ✅ 移除服务器代码中硬编码的 API Key
- ✅ 创建环境变量配置文件模板
- ✅ 优化 MapContainer 中的初始化检查逻辑
- ✅ 清理未使用的状态变量

## 🚀 部署选项

### 选项 1: Vercel 部署（推荐 - 最简单）

```bash
# 1. 安装 Vercel CLI
npm i -g vercel

# 2. 在项目根目录部署
cd /Users/ivanli/newmap/baidu-maps-app
vercel

# 3. 选择 client 目录作为项目根目录
# 4. 配置环境变量 VITE_BROWSER_AK
```

### 选项 2: Netlify 部署

```bash
# 1. 安装 Netlify CLI
npm i -g netlify-cli

# 2. 构建项目（已完成）
cd /Users/ivanli/newmap/baidu-maps-app/client
npm run build

# 3. 部署
netlify deploy --prod --dir=dist
```

### 选项 3: 本地服务器部署

```bash
# 1. 启动后端服务器（如果需要）
cd /Users/ivanli/newmap/baidu-maps-app/server
npm install
# 配置 .env 文件
npm start

# 2. 启动前端开发服务器
cd /Users/ivanli/newmap/baidu-maps-app/client
npm install
# 配置 .env 文件
npm run dev
```

### 选项 4: 静态文件服务器

构建产物在 `client/dist` 目录，可以：
- 上传到任何静态文件托管服务
- 使用 nginx/apache 等 Web 服务器
- 使用 GitHub Pages

## 📝 部署前检查清单

- [ ] 配置 `.env` 文件（参考 `.env.example`）
- [ ] 在百度地图控制台配置 Referer 白名单
- [ ] 测试本地构建是否正常
- [ ] 检查 API Key 是否正确配置

## 🔧 环境变量配置

### 前端 (client/.env)
```
VITE_BROWSER_AK=your_browser_ak_here
VITE_API_BASE_URL=http://localhost:3001  # 或生产环境的后端地址
```

### 后端 (server/.env)
```
SERVER_AK=your_server_ak_here
BROWSER_AK=your_browser_ak_here
PORT=3001
```

## 📦 构建产物

前端构建产物位于：`client/dist/`

包含：
- `index.html` - 入口文件
- `assets/` - 静态资源（CSS、JS）

