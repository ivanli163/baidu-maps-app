# 后端服务器修复总结

## 问题
访问 `http://localhost:3001` 显示 **Cannot GET /**

## 原因
服务器只定义了 API 端点（`/api/direction`, `/api/suggestion`, `/api/map-script`），但没有定义根路径 `/` 的处理器。

## 解决方案

### 1. 添加根路径处理器
在 `server/index.js` 中添加了根路径的 GET 处理器，返回服务器状态和可用的 API 端点列表：

```javascript
app.get('/', (req, res) => {
    res.json({
        status: 'running',
        message: 'Baidu Maps API Proxy Server',
        endpoints: {
            direction: '/api/direction?origin=lat,lng&destination=lat,lng',
            suggestion: '/api/suggestion?query=关键词&region=城市名',
            mapScript: '/api/map-script?v=3.0&callback=initMapCallback'
        },
        timestamp: new Date().toISOString()
    });
});
```

### 2. 添加 npm 脚本
在 `server/package.json` 中添加了启动脚本：

```json
"scripts": {
    "start": "node index.js",
    "dev": "node index.js"
}
```

### 3. 添加静态文件服务
添加了静态文件服务中间件，用于提供测试页面：

```javascript
app.use(express.static('public'));
```

### 4. 创建 API 测试页面
创建了一个美观的测试页面 `server/public/test.html`，可以方便地测试所有 API 端点。

## 可用的 API 端点

### 1. 服务器状态
- **URL**: `http://localhost:3001/`
- **方法**: GET
- **返回**: 服务器状态和可用端点列表

### 2. 地点输入提示 (Place Suggestion API)
- **URL**: `http://localhost:3001/api/suggestion`
- **方法**: GET
- **参数**:
  - `query`: 搜索关键词（必需）
  - `region`: 城市/区域（可选，默认"全国"）
- **示例**: `http://localhost:3001/api/suggestion?query=天安门&region=北京`
- **参考文档**: https://lbsyun.baidu.com/faq/api?title=webapi/place-suggestion-api

### 3. 路线规划 (Direction API)
- **URL**: `http://localhost:3001/api/direction`
- **方法**: GET
- **参数**:
  - `origin`: 起点坐标（纬度,经度）
  - `destination`: 终点坐标（纬度,经度）
- **示例**: `http://localhost:3001/api/direction?origin=40.056878,116.30815&destination=39.915285,116.403857`

### 4. 地图脚本代理
- **URL**: `http://localhost:3001/api/map-script`
- **方法**: GET
- **参数**:
  - `v`: API 版本（可选，默认 3.0）
  - `callback`: 回调函数名（可选）

## 测试页面
访问 `http://localhost:3001/test.html` 可以使用可视化界面测试所有 API 端点。

## 启动服务器
```bash
cd server
npm start
```

服务器将在 `http://localhost:3001` 上运行。

## 注意事项
- 确保 `.env` 文件中配置了正确的 `SERVER_AK` 和 `BROWSER_AK`
- Suggestion API 使用浏览器端 AK 以避免 CORS 问题
- Direction API 使用服务器端 AK
