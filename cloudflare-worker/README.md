# 百度地图API代理服务 - Cloudflare Worker

## 🚀 概述

这是一个基于Cloudflare Worker的百度地图API代理服务，旨在解决API权限问题并提供全球CDN加速。

## ✨ 特性

- 🌍 **全球CDN加速** - 利用Cloudflare的全球网络
- 🔒 **CORS支持** - 解决跨域问题
- 🛡️ **API密钥保护** - 隐藏真实API密钥
- ⚡ **高性能** - 边缘计算，毫秒级响应
- 🔄 **负载均衡** - 分散API调用压力
- 📊 **监控日志** - 实时监控和调试

## 🛠️ 支持的API端点

| 端点 | 功能 | 参数 |
|------|------|------|
| `/api/direction` | 驾车路线规划 | `origin`, `destination` |
| `/api/geocoding` | 地理编码 | `address`, `city` |
| `/api/reverse-geocoding` | 逆地理编码 | `location` |
| `/api/suggestion` | 地点搜索建议 | `query`, `region` |
| `/api/map-script` | 地图脚本代理 | `v`, `callback` |

## 🚀 快速部署

### 1. 安装依赖

```bash
cd cloudflare-worker
npm install
```

### 2. 配置环境变量

创建 `.dev.vars` 文件：

```env
BAIDU_API_KEY=your_baidu_api_key_here
```

### 3. 本地开发

```bash
npm run dev
```

### 4. 部署到Cloudflare

```bash
# 部署到生产环境
npm run deploy

# 部署到测试环境
npm run deploy:staging
```

## 📝 配置说明

### 百度地图开放平台配置

1. **登录百度地图开放平台**
   - 访问：https://lbsyun.baidu.com/apiconsole/key

2. **创建应用**
   - 应用类型：**浏览器端**
   - 启用服务：
     - ✓ JavaScript API服务
     - ✓ WebAPI服务
     - ✓ 路线规划服务

3. **配置白名单**
   - Referer白名单：`*.workers.dev` 或你的自定义域名
   - IP白名单：`0.0.0.0/0`（开发阶段）

4. **获取API Key**
   - 复制AK值，配置到环境变量中

### Cloudflare Workers配置

1. **登录Cloudflare Dashboard**
   - 访问：https://dash.cloudflare.com/workers

2. **创建Worker**
   - 名称：`baidu-maps-proxy`
   - 脚本：使用 `src/index.js`

3. **设置环境变量**
   - 变量名：`BAIDU_API_KEY`
   - 值：你的百度地图API Key

## 🔧 API使用示例

### 驾车路线规划

```javascript
// 请求示例
const response = await fetch('https://your-worker.workers.dev/api/direction?origin=22.6095,114.0308&destination=22.6393,113.8109');
const data = await response.json();

// 响应格式
{
  "status": 0,
  "message": "ok",
  "result": {
    "routes": [
      {
        "distance": 35000,
        "duration": 1800,
        "steps": [...]
      }
    ]
  }
}
```

### 地理编码

```javascript
// 请求示例
const response = await fetch('https://your-worker.workers.dev/api/geocoding?address=深圳北站&city=深圳');
const data = await response.json();
```

### 地点搜索建议

```javascript
// 请求示例
const response = await fetch('https://your-worker.workers.dev/api/suggestion?query=深圳北站&region=深圳');
const data = await response.json();
```

## 🔧 集成到前端

### 更新前端API配置

修改 `client/src/services/baiduMapServices.js`：

```javascript
// 将API基础URL替换为Worker地址
const WORKER_API_BASE = 'https://your-worker.workers.dev';

export const calculateDrivingRoute = async (map, startPoint, endPoint) => {
    const origin = `${startPoint.lat},${startPoint.lng}`;
    const destination = `${endPoint.lat},${endPoint.lng}`;

    const response = await fetch(`${WORKER_API_BASE}/api/direction?origin=${origin}&destination=${destination}`);

    const data = await response.json();

    if (data.status === 0) {
        return {
            distance: `${(data.result.routes[0].distance / 1000).toFixed(1)}公里`,
            duration: `${Math.round(data.result.routes[0].duration / 60)}分钟`,
            path: parsePolyline(data.result.routes[0])
        };
    } else {
        throw new Error(data.message);
    }
};
```

## 📊 监控和调试

### 查看日志

```bash
npm run tail
```

### 健康检查

```bash
curl https://your-worker.workers.dev/
```

### 测试API

```bash
# 测试路线规划
curl "https://your-worker.workers.dev/api/direction?origin=22.6095,114.0308&destination=22.6393,113.8109"

# 测试地理编码
curl "https://your-worker.workers.dev/api/geocoding?address=深圳北站"
```

## 🔒 安全考虑

1. **API密钥保护** - 通过环境变量管理，不暴露在客户端
2. **请求限制** - 建议在百度地图平台设置合理的QPS限制
3. **域名限制** - 配置Referer白名单，只允许授权域名访问
4. **日志监控** - 定期检查异常请求和错误日志

## 🚨 故障排除

### 常见问题

1. **API密钥错误**
   ```
   错误: "APP不存在，AK有误请检查再重试"
   解决: 检查环境变量中的API Key是否正确
   ```

2. **服务被禁用**
   ```
   错误: "APP 服务被禁用"
   解决: 在百度地图开放平台启用相应的API服务
   ```

3. **CORS错误**
   ```
   错误: "Cross-Origin Request Blocked"
   解决: 确保Worker正确设置了CORS头
   ```

4. **IP限制**
   ```
   错误: "IP验证失败"
   解决: 在百度地图平台添加Cloudflare的IP到白名单
   ```

## 💰 费用说明

- **Cloudflare Workers** - 免费套餐：每天100,000次请求
- **百度地图API** - 按照调用次数计费，具体查看平台定价
- **总成本** - 对于个人项目，基本可以免费使用

## 📈 性能优化

1. **缓存策略** - 可以使用Cloudflare KV存储缓存常用请求
2. **压缩响应** - 启用gzip压缩减少传输大小
3. **边缘缓存** - 设置合理的缓存头
4. **请求合并** - 将多个小请求合并为一个大请求

## 🤝 贡献

欢迎提交Issue和Pull Request来改进这个项目。

## 📄 许可证

MIT License