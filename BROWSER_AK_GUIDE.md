# 百度地图浏览器端AK申请指南

## 免费方案说明
本地开发完全免费，只需将白名单设置为 `localhost` 即可。

## 申请步骤

### 1. 登录百度地图开放平台
访问：https://lbsyun.baidu.com/apiconsole/key

### 2. 创建应用
点击"创建应用"按钮

### 3. 填写应用信息
- **应用名称**：随意填写，如"百度地图测试应用"
- **应用类型**：**必须选择"浏览器端"**
- **启用服务**：勾选"JavaScript API"

### 4. 配置白名单（重要）

#### 本地开发配置（免费）
在"Referer白名单"中填写：
```
localhost
```
或者更宽松的配置（仅开发时使用）：
```
*
```

#### 如需公网访问
如果将来需要部署到公网，可以使用以下免费方案：

**方案A：使用免费域名服务**
- Vercel：https://vercel.com （自动提供 `.vercel.app` 域名）
- Netlify：https://netlify.com （自动提供 `.netlify.app` 域名）
- GitHub Pages：https://pages.github.com （提供 `.github.io` 域名）

**方案B：使用内网穿透（临时测试）**
- ngrok：`ngrok http 5173` （提供临时域名）
- localtunnel：`npx localtunnel --port 5173`

部署后，将对应的域名添加到白名单即可。

### 5. 提交并获取AK
点击"提交"后，系统会生成一个AK（类似：`abcdefghijklmnopqrstuvwxyz123456`）

### 6. 配置到项目
将获取的浏览器端AK填入：
```
baidu-maps-app/client/.env
```
文件内容：
```env
VITE_BROWSER_AK=你的浏览器端AK
```

## 注意事项
1. **浏览器端AK** 和 **服务端AK** 是两个不同的密钥，需要分别申请
2. 本地开发时，白名单设置为 `localhost` 即可，完全免费
3. 不要将白名单设置为 `*` 部署到生产环境，会有安全风险
4. 如果遇到"AK验证失败"，检查：
   - AK类型是否为"浏览器端"
   - 白名单是否包含 `localhost`
   - 是否启用了"JavaScript API"服务
