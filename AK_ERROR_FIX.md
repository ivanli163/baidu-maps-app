# 🔧 "app不存在或被禁用" 错误解决方案

## 问题原因

您看到 "app不存在或被禁用" 错误，是因为当前使用的百度地图 API Key (AK) 有以下问题之一：

1. ❌ **AK 不是您自己申请的** - 当前使用的是示例 AK
2. ❌ **白名单未配置** - `localhost` 没有添加到 Referer 白名单
3. ❌ **AK 类型错误** - 使用了服务端 AK 而不是浏览器端 AK
4. ❌ **AK 已被禁用** - 该 AK 已在百度地图控制台被禁用

## 🎯 解决方案（完全免费）

### 步骤 1: 申请您自己的浏览器端 AK

1. **访问百度地图开放平台**
   - 地址: https://lbsyun.baidu.com/apiconsole/key
   - 如果没有账号，先注册一个（免费）

2. **点击 "创建应用"**

3. **填写应用信息**
   ```
   应用名称: 我的地图应用（随意填写）
   应用类型: ⚠️ 必须选择 "浏览器端"
   启用服务: ✓ 勾选 "JavaScript API"
   ```

4. **配置 Referer 白名单（重要！）**
   
   在 "Referer白名单" 输入框中填写：
   ```
   localhost
   ```
   
   或者开发阶段使用更宽松的配置：
   ```
   *
   ```
   ⚠️ 注意：`*` 只能用于开发，不要用于生产环境！

5. **提交并复制 AK**
   - 点击 "提交" 按钮
   - 复制生成的 AK（类似：`abcdefghijklmnopqrstuvwxyz123456`）

### 步骤 2: 更新项目配置

1. **打开客户端配置文件**
   ```bash
   # 文件路径
   /Users/ivanli/newmap/baidu-maps-app/client/.env
   ```

2. **替换 AK**
   ```env
   VITE_BROWSER_AK=你刚才复制的浏览器端AK
   ```

3. **保存文件**

### 步骤 3: 重启前端应用

在终端中执行：

```bash
# 停止当前运行的前端（按 Ctrl+C）
# 然后重新启动
cd /Users/ivanli/newmap/baidu-maps-app/client
npm run dev
```

### 步骤 4: 验证修复

1. 打开浏览器访问: http://localhost:5173/
2. 打开浏览器开发者工具（F12）
3. 查看 Console 标签，应该没有 AK 相关错误
4. 地图应该正常显示

## 🔍 常见问题排查

### Q1: 还是显示 "app不存在或被禁用"
**检查清单：**
- [ ] AK 类型是否为 "浏览器端"（不是服务端）
- [ ] 白名单是否包含 `localhost`
- [ ] 是否启用了 "JavaScript API" 服务
- [ ] 是否重启了前端应用
- [ ] 浏览器是否清除了缓存（Ctrl+Shift+R 强制刷新）

### Q2: 显示 "AK 验证失败"
**解决方法：**
1. 检查 `.env` 文件中的 AK 是否正确复制（没有多余空格）
2. 确认使用的是 **浏览器端 AK**，不是服务端 AK
3. 在百度地图控制台检查 AK 状态是否为 "启用"

### Q3: 地图显示空白
**可能原因：**
1. AK 配置正确，但网络问题导致地图瓦片加载失败
2. 浏览器控制台查看是否有其他 JavaScript 错误
3. 检查是否被防火墙或广告拦截器阻止

## 📋 当前配置检查

### 客户端 AK 配置
文件: `/Users/ivanli/newmap/baidu-maps-app/client/.env`
```env
VITE_BROWSER_AK=ox1ySbonyUkiUu9KRanz4ISKugcjMrxZ
```
⚠️ **这个 AK 需要替换成您自己申请的！**

### 服务端 AK 配置
文件: `/Users/ivanli/newmap/baidu-maps-app/server/.env`
```env
SERVER_AK=您的服务端AK
BROWSER_AK=您的浏览器端AK
```

## 🎓 AK 类型说明

百度地图有两种 AK：

| AK 类型 | 用途 | 使用场景 | 安全验证 |
|---------|------|----------|----------|
| **浏览器端 AK** | 前端 JavaScript API | 网页中直接调用地图 API | Referer 白名单 |
| **服务端 AK** | 后端 Web API | 服务器端调用 REST API | IP 白名单或 SN 签名 |

本项目需要 **两个 AK**：
- 前端使用：浏览器端 AK
- 后端使用：服务端 AK（用于路线规划等 API）

## 🔗 相关链接

- [百度地图控制台](https://lbsyun.baidu.com/apiconsole/key)
- [JavaScript API 文档](https://lbsyun.baidu.com/index.php?title=jspopular3.0)
- [Web 服务 API 文档](https://lbsyun.baidu.com/faq/api?title=webapi)
- [常见问题](https://lbsyun.baidu.com/faq/search)

## ✅ 完成后

配置完成后，您应该能够：
- ✓ 在 http://localhost:5173/ 看到正常的地图
- ✓ 搜索地点并添加标注
- ✓ 规划路线
- ✓ 保存和管理路线

如果还有问题，请检查浏览器控制台的具体错误信息！
