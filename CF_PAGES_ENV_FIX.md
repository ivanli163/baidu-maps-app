# Cloudflare Pages 环境变量配置修复

## ❌ 问题

Cloudflare Pages 提示：**"Variables cannot be added to a Worker that only has static assets."**

这是因为纯静态 Pages 项目不支持运行时环境变量。

## ✅ 解决方案

### 方案 1: 使用构建时环境变量（推荐）

在 Cloudflare Pages 的构建设置中配置环境变量，这样会在构建时注入到代码中。

#### 步骤：

1. **进入 Pages 项目设置**
   - Dashboard → Workers & Pages → baidu-maps-app → Settings

2. **配置构建设置**
   - 找到 **Builds** 部分
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `/` (或留空)

3. **添加环境变量**（在 Builds 设置中）
   - 找到 **Environment variables** 或 **Build environment variables**
   - 添加：
     ```
     VITE_API_BASE_URL=https://baidu-maps-proxy-prod.ivanli163.workers.dev
     VITE_BROWSER_AK=ox1ySbonyUkiUu9KRanz4ISKugcjMrxZ
     ```

4. **重新部署**
   - 在 Deployments 页面触发新的部署

### 方案 2: 创建 Functions 文件（让 Pages 支持环境变量）

我已经创建了 `client/functions/_middleware.js` 文件，这会让 Pages 识别为 Functions 项目，从而支持环境变量。

#### 步骤：

1. **确认文件存在**
   ```bash
   ls client/functions/_middleware.js
   ```

2. **重新部署**
   - 上传包含 `functions` 目录的构建产物
   - 或者通过 Git 连接自动部署

3. **添加环境变量**
   - 现在可以在 Settings → Environment variables 中添加变量了

### 方案 3: 使用 wrangler.toml 配置（如果使用 Wrangler）

如果使用 Wrangler 部署，可以在 `wrangler.toml` 中配置：

```toml
[env.production]
vars = { 
  VITE_API_BASE_URL = "https://baidu-maps-proxy-prod.ivanli163.workers.dev",
  VITE_BROWSER_AK = "ox1ySbonyUkiUu9KRanz4ISKugcjMrxZ"
}
```

## 🎯 推荐方案：方案 1（构建时环境变量）

这是最简单可靠的方法：

1. 在 Pages 项目设置中找到 **Builds** 部分
2. 在 **Environment variables** 中添加变量
3. 这些变量会在构建时注入到 Vite 应用中
4. 重新部署项目

## 📝 验证

部署后，检查：
1. 打开网站
2. 查看浏览器控制台（F12）
3. 检查网络请求是否指向正确的 Worker URL
4. 检查是否有 API Key 相关的错误

## 🔧 如果仍然无法添加

### 选项 A: 直接在代码中配置（临时方案）

修改 `client/src/services/baiduMapServices.js`：

```javascript
// 使用 Cloudflare Pages 的环境变量，如果不存在则使用默认值
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 
  'https://baidu-maps-proxy-prod.ivanli163.workers.dev';
```

然后在构建前创建 `.env.production` 文件（但不要提交到 Git）。

### 选项 B: 使用 Cloudflare Workers 绑定

如果 Pages 仍然不支持，可以考虑：
1. 将前端也部署为 Worker
2. 或者使用 Cloudflare Workers Sites

---

**建议**: 优先尝试方案 1（构建时环境变量），这是 Cloudflare Pages 的标准做法。

