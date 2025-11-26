# ✅ Cloudflare Pages 环境变量问题解决方案

## ❌ 问题

**错误提示**: "Variables cannot be added to a Worker that only has static assets."

这是因为纯静态 Pages 项目不支持运行时环境变量。

## ✅ 解决方案

我已经创建了 `client/functions/_middleware.js` 文件，这会让 Cloudflare Pages 识别为 **Functions 项目**，从而支持环境变量。

### 📋 操作步骤

#### 方法 1: 使用 Functions（已配置）

1. **重新部署项目**
   - 我已经创建了 `client/functions/_middleware.js`
   - 重新构建并上传包含 `functions` 目录的构建产物

2. **上传新的构建产物**
   ```bash
   # 构建产物已包含 functions 目录
   # 在 Cloudflare Dashboard 上传 client/dist/ 目录
   ```

3. **现在可以添加环境变量**
   - 进入 Pages 项目 → Settings → Environment variables
   - 现在应该可以添加变量了

#### 方法 2: 在构建设置中配置（推荐，更简单）

如果方法 1 不行，使用构建时环境变量：

1. **进入 Pages 项目设置**
   - Dashboard → Workers & Pages → baidu-maps-app → Settings

2. **找到 Builds 部分**
   - 找到 **Build command** 和 **Build output directory**

3. **添加构建环境变量**
   - 在 **Builds** 设置中，找到 **Environment variables** 或 **Build environment variables**
   - 添加：
     ```
     VITE_API_BASE_URL=https://baidu-maps-proxy-prod.ivanli163.workers.dev
     VITE_BROWSER_AK=ox1ySbonyUkiUu9KRanz4ISKugcjMrxZ
     ```

4. **配置构建命令**（如果还没有）
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: `/` (或留空)

5. **连接 Git 仓库自动部署**（推荐）
   - 在 Pages 项目设置中连接 GitHub/GitLab
   - 这样每次推送代码会自动构建和部署
   - 环境变量会在构建时自动注入

#### 方法 3: 直接在代码中硬编码（临时方案）

如果以上方法都不行，可以临时在代码中直接配置：

修改 `client/src/services/baiduMapServices.js`:

```javascript
// 临时方案：直接使用 Worker URL
const API_BASE_URL = 'https://baidu-maps-proxy-prod.ivanli163.workers.dev';
```

修改 `client/src/components/MapContainer.jsx`:

```javascript
// 临时方案：直接使用 API Key
const ak = 'ox1ySbonyUkiUu9KRanz4ISKugcjMrxZ';
```

**注意**: 这不是最佳实践，但可以快速解决问题。

## 🎯 推荐流程

### 最佳方案：连接 Git 仓库 + 构建时环境变量

1. **将代码推送到 GitHub/GitLab**
   ```bash
   git add .
   git commit -m "Add functions support for Pages"
   git push
   ```

2. **在 Cloudflare Pages 连接仓库**
   - Dashboard → Pages → Create project → Connect to Git
   - 选择您的仓库
   - 配置构建设置：
     - Framework preset: Vite
     - Build command: `npm run build`
     - Build output directory: `dist`
     - Root directory: `client`

3. **添加环境变量**
   - 在项目设置 → Environment variables
   - 添加两个变量（现在应该可以了，因为有 functions）

4. **自动部署**
   - 每次推送代码会自动构建和部署
   - 环境变量会在构建时注入

## 📝 当前状态

- ✅ 已创建 `client/functions/_middleware.js`
- ✅ 已重新构建项目
- ⏳ 需要重新上传构建产物或连接 Git 仓库

## 🔍 验证

部署后检查：
1. 打开网站
2. 查看浏览器控制台（F12）
3. 检查网络请求是否指向 Worker URL
4. 检查地图是否正常加载

---

**建议**: 优先尝试连接 Git 仓库自动部署，这是最可靠的方式。

