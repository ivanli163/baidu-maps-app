# Cloudflare 部署说明

## 🔑 需要的密钥

### 1. Cloudflare 账户
- **不需要**手动提供 API Key
- 部署时会通过浏览器 OAuth 登录
- 只需有 Cloudflare 账户即可（免费注册）

### 2. 百度地图 API Key
- **需要**：用于 Worker 中调用百度地图 API
- 如果还没有，可以从环境变量文件读取
- 部署时会提示输入

## 🚀 部署步骤

### 方式 1: 使用自动化脚本（推荐）

```bash
cd /Users/ivanli/newmap/baidu-maps-app
./deploy-to-cf.sh
```

脚本会自动：
1. 检查并安装依赖
2. 引导登录 Cloudflare（浏览器打开）
3. 提示输入百度地图 API Key
4. 部署 Worker
5. 部署前端到 Pages

### 方式 2: 手动部署

#### 步骤 1: 登录 Cloudflare
```bash
cd /Users/ivanli/newmap/baidu-maps-app/cloudflare-worker
wrangler login
# 浏览器会自动打开，完成登录
```

#### 步骤 2: 配置百度地图 API Key
```bash
# 方式 A: 从环境变量文件读取（如果存在）
cd /Users/ivanli/newmap/baidu-maps-app/cloudflare-worker
if [ -f ".dev.vars" ]; then
    api_key=$(grep BAIDU_API_KEY .dev.vars | cut -d'=' -f2)
    echo "$api_key" | wrangler secret put BAIDU_API_KEY
fi

# 方式 B: 手动输入
wrangler secret put BAIDU_API_KEY
# 然后粘贴您的百度地图 API Key
```

#### 步骤 3: 部署 Worker
```bash
cd /Users/ivanli/newmap/baidu-maps-app/cloudflare-worker
wrangler deploy --env production
```

#### 步骤 4: 部署前端到 Pages
```bash
cd /Users/ivanli/newmap/baidu-maps-app/client
npm run build
wrangler pages deploy dist --project-name=baidu-maps-app
```

## 📝 部署后配置

### 1. 获取 Worker URL
部署完成后，会显示 Worker URL，类似：
```
https://baidu-maps-proxy-prod.xxxxx.workers.dev
```

### 2. 更新前端环境变量
在 Cloudflare Pages 项目设置中，添加环境变量：
```
VITE_API_BASE_URL=https://baidu-maps-proxy-prod.xxxxx.workers.dev
VITE_BROWSER_AK=您的浏览器端AK
```

### 3. 更新百度地图白名单
在百度地图控制台添加：
- Worker URL: `*.workers.dev`
- Pages URL: `*.pages.dev`

## ❓ 常见问题

### Q: 需要 Cloudflare API Token 吗？
**A**: 不需要。使用 `wrangler login` 通过浏览器 OAuth 登录即可。

### Q: 百度地图 API Key 从哪里获取？
**A**: 
1. 如果已有 `.env` 文件，可以从那里读取
2. 或者访问 https://lbsyun.baidu.com/apiconsole/key 申请

### Q: 部署失败怎么办？
**A**: 
1. 检查是否已登录：`wrangler whoami`
2. 检查 API Key 是否正确配置：`wrangler secret list`
3. 查看错误日志

