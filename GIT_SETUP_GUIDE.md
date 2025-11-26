# Git 仓库设置指南

## ✅ 已完成

- ✅ 初始化 Git 仓库
- ✅ 创建 .gitignore 文件
- ✅ 添加项目文件
- ✅ 创建初始提交

## 🚀 下一步：推送到 GitHub/GitLab

### 步骤 1: 在 GitHub 创建新仓库

1. 访问 [GitHub](https://github.com/new) 或 [GitLab](https://gitlab.com/projects/new)
2. 创建新仓库：
   - Repository name: `baidu-maps-app` (或您喜欢的名称)
   - Description: "百度地图路径规划应用"
   - 选择 **Public** 或 **Private**
   - **不要** 初始化 README、.gitignore 或 license（我们已经有了）
3. 点击 **Create repository**

### 步骤 2: 连接本地仓库到远程

在终端运行以下命令（替换 `YOUR_USERNAME` 为您的 GitHub 用户名）：

```bash
cd /Users/ivanli/newmap/baidu-maps-app

# 添加远程仓库（GitHub）
git remote add origin https://github.com/YOUR_USERNAME/baidu-maps-app.git

# 或者使用 SSH（如果已配置 SSH key）
# git remote add origin git@github.com:YOUR_USERNAME/baidu-maps-app.git

# 推送代码
git branch -M main
git push -u origin main
```

### 步骤 3: 在 Cloudflare Pages 连接仓库

1. **访问 Cloudflare Dashboard**
   - https://dash.cloudflare.com/
   - 进入 **Workers & Pages**

2. **创建新项目或连接现有项目**
   - 点击 **Create a project**
   - 选择 **Connect to Git**

3. **选择 Git 提供商**
   - 选择 **GitHub** 或 **GitLab**
   - 授权 Cloudflare 访问您的仓库

4. **选择仓库**
   - 选择 `baidu-maps-app` 仓库
   - 点击 **Begin setup**

5. **配置构建设置**
   - **Project name**: `baidu-maps-app`
   - **Production branch**: `main`
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `client` ⚠️ **重要：设置为 client**

6. **添加环境变量**
   - 在构建设置页面，找到 **Environment variables**
   - 点击 **Add variable**
   - 添加：
     ```
     VITE_API_BASE_URL = https://baidu-maps-proxy-prod.ivanli163.workers.dev
     VITE_BROWSER_AK = ox1ySbonyUkiUu9KRanz4ISKugcjMrxZ
     ```
   - Environment: 选择 **Production** 和 **Preview**

7. **保存并部署**
   - 点击 **Save and Deploy**
   - Cloudflare 会自动构建和部署

## 📝 重要配置说明

### Root Directory 设置

**必须设置为 `client`**，因为：
- 前端代码在 `client/` 目录
- `package.json` 在 `client/` 目录
- 构建命令需要在 `client/` 目录执行

### 环境变量

环境变量会在构建时注入到 Vite 应用中，所以：
- 变量名必须以 `VITE_` 开头
- 在代码中通过 `import.meta.env.VITE_XXX` 访问

## 🔍 验证部署

部署完成后：

1. **查看部署日志**
   - 在 Pages 项目的 **Deployments** 页面
   - 查看构建日志，确认没有错误

2. **访问网站**
   - 部署完成后会显示网站 URL
   - 类似：`https://baidu-maps-app.pages.dev`

3. **测试功能**
   - 打开网站
   - 检查地图是否正常加载
   - 测试路线规划功能
   - 查看浏览器控制台是否有错误

## 🔄 后续更新

每次推送代码到 `main` 分支，Cloudflare Pages 会自动：
1. 检测到新的提交
2. 触发构建
3. 部署新版本

您也可以：
- 在 **Deployments** 页面手动触发重新部署
- 查看每次部署的构建日志
- 回滚到之前的版本

## ⚠️ 注意事项

1. **不要提交敏感信息**
   - `.env` 文件已在 `.gitignore` 中
   - 不要提交 API Key 到代码中

2. **环境变量安全**
   - `VITE_BROWSER_AK` 会在前端代码中暴露
   - 这是正常的，因为这是浏览器端 API Key
   - 确保在百度地图控制台配置了正确的 Referer 白名单

3. **Functions 目录**
   - `client/functions/` 目录已包含在仓库中
   - 这会让 Pages 支持环境变量

## 🐛 故障排查

### 构建失败

1. 检查构建日志中的错误信息
2. 确认 Root directory 设置为 `client`
3. 确认 Build command 和 Build output 正确

### 环境变量不生效

1. 确认变量名以 `VITE_` 开头
2. 确认在 Production 和 Preview 环境都添加了
3. 重新部署项目

### 网站无法访问

1. 检查部署状态是否为成功
2. 查看浏览器控制台错误
3. 确认 Worker URL 是否正确

---

**下一步**: 按照步骤 1-3 操作，将代码推送到 GitHub 并连接 Cloudflare Pages。

