# Cloudflare Pages 环境变量配置指南

## 📝 需要添加的环境变量

```
VITE_API_BASE_URL=https://baidu-maps-prod.ivanli163.workers.dev
VITE_BROWSER_AK=ox1ySbonyUkiUu9KRanz4ISKugcjMrxZ
```

## 🎯 配置步骤

### 方法 1: 在 Cloudflare Dashboard 中配置（推荐）

#### 步骤 1: 进入 Pages 项目
1. 访问 [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. 点击左侧菜单的 **Workers & Pages**
3. 找到您的项目 `baidu-maps-app`
4. 点击项目名称进入项目详情

#### 步骤 2: 添加环境变量
1. 在项目页面，点击顶部的 **Settings** 标签
2. 在左侧菜单中找到 **Environment variables**（环境变量）
3. 点击 **Add variable**（添加变量）

#### 步骤 3: 添加第一个变量
- **Variable name**: `VITE_API_BASE_URL`
- **Value**: `https://baidu-maps-proxy-prod.ivanli163.workers.dev`
- **Environment**: 选择 **Production**（生产环境）
- 点击 **Save**

#### 步骤 4: 添加第二个变量
- **Variable name**: `VITE_BROWSER_AK`
- **Value**: `ox1ySbonyUkiUu9KRanz4ISKugcjMrxZ`
- **Environment**: 选择 **Production**（生产环境）
- 点击 **Save**

#### 步骤 5: 重新部署（如果需要）
- 如果项目已经部署，环境变量更改后需要重新部署
- 点击 **Deployments** 标签
- 找到最新的部署，点击右侧的 **...** 菜单
- 选择 **Retry deployment**（重新部署）

### 方法 2: 在创建项目时添加

如果您还没有创建 Pages 项目：

1. 在创建项目时，会有 **Environment variables** 选项
2. 直接在那里添加：
   - `VITE_API_BASE_URL` = `https://baidu-maps-proxy-prod.ivanli163.workers.dev`
   - `VITE_BROWSER_AK` = `ox1ySbonyUkiUu9KRanz4ISKugcjMrxZ`

### 方法 3: 使用 Wrangler CLI（如果支持）

```bash
# 注意：Pages 的环境变量可能需要通过 Dashboard 配置
# 以下命令仅供参考，可能不适用于 Pages
cd /Users/ivanli/newmap/baidu-maps-app/client

# 如果支持，可以尝试：
wrangler pages secret put VITE_API_BASE_URL --project-name=baidu-maps-app
# 然后输入: https://baidu-maps-proxy-prod.ivanli163.workers.dev

wrangler pages secret put VITE_BROWSER_AK --project-name=baidu-maps-app
# 然后输入: ox1ySbonyUkiUu9KRanz4ISKugcjMrxZ
```

## 🔍 验证配置

### 检查环境变量是否生效

1. 在 Pages 项目设置中查看 **Environment variables**
2. 确认两个变量都已添加
3. 重新部署项目
4. 访问部署的网站，打开浏览器开发者工具（F12）
5. 在 Console 中检查是否有错误
6. 在 Network 标签中检查 API 请求是否指向正确的 Worker URL

## ⚠️ 注意事项

1. **环境选择**: 
   - Production（生产环境）- 用于正式部署
   - Preview（预览环境）- 用于预览部署
   - 建议两个环境都配置

2. **变量名称**: 
   - Vite 的环境变量必须以 `VITE_` 开头
   - 变量名区分大小写

3. **重新部署**: 
   - 添加或修改环境变量后，需要重新部署才能生效
   - 可以在 Deployments 页面触发重新部署

4. **安全性**: 
   - `VITE_BROWSER_AK` 会在前端代码中暴露
   - 这是正常的，因为这是浏览器端 API Key
   - 确保在百度地图控制台配置了正确的 Referer 白名单

## 📸 可视化步骤（文字描述）

```
Cloudflare Dashboard
  └─ Workers & Pages
      └─ baidu-maps-app (您的项目)
          └─ Settings (设置)
              └─ Environment variables (环境变量)
                  ├─ Add variable (添加变量)
                  │   ├─ Variable name: VITE_API_BASE_URL
                  │   ├─ Value: https://baidu-maps-proxy-prod.ivanli163.workers.dev
                  │   └─ Environment: Production
                  │
                  └─ Add variable (添加变量)
                      ├─ Variable name: VITE_BROWSER_AK
                      ├─ Value: ox1ySbonyUkiUu9KRanz4ISKugcjMrxZ
                      └─ Environment: Production
```

## ✅ 配置完成检查清单

- [ ] 已添加 `VITE_API_BASE_URL` 环境变量
- [ ] 已添加 `VITE_BROWSER_AK` 环境变量
- [ ] 两个变量都设置为 Production 环境
- [ ] 已重新部署项目
- [ ] 已测试网站功能是否正常
- [ ] 已检查浏览器控制台无错误

---

**提示**: 如果遇到问题，可以在 Cloudflare Dashboard 的 Deployments 页面查看部署日志。

