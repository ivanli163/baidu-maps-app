# 百度地图路径规划应用

一个基于百度地图 JavaScript API 的纯浏览器端路径规划应用，支持地点搜索、路线规划、标注点管理和路线保存功能。

## ✨ 特性

- 🗺️ **地图显示和交互** - 完整的地图浏览、缩放、拖动功能
- 📍 **标注点管理** - 右键点击添加标注点，支持命名和删除
- 🚗 **路线规划** - 点击设置起终点，自动计算驾车路线
- 🔍 **地点搜索** - 实时搜索地点并显示建议
- 💾 **路线保存** - 保存常用路线，一键加载历史路线
- 📦 **数据持久化** - 使用 LocalStorage 保存数据，刷新不丢失

## 🏗️ 技术架构

### 纯浏览器端实现

本应用完全使用浏览器端技术，**无需后端服务器**：

```
浏览器 → React App → 百度地图 JavaScript API
```

### 技术栈

- **前端框架**: React 19 + Vite 7
- **地图服务**: 百度地图 JavaScript API v3.0
- **数据存储**: LocalStorage
- **样式**: CSS

### 百度地图 API 使用

| 功能 | API 类 | 说明 |
|------|--------|------|
| 地图显示 | `BMap.Map` | 地图容器和基础交互 |
| 路线规划 | `BMap.DrivingRoute` | 驾车路线计算 |
| 地点搜索 | `BMap.LocalSearch` | 本地地点搜索 |
| 标注点 | `BMap.Marker` | 地图标记 |
| 路线绘制 | `BMap.Polyline` | 路径绘制 |

## 🚀 快速开始

### 前置要求

1. Node.js 16+ 
2. 百度地图浏览器端 AK（API Key）

### 申请百度地图 AK

1. 访问 [百度地图开放平台](https://lbsyun.baidu.com/apiconsole/key)
2. 创建应用，**应用类型选择"浏览器端"**
3. 启用服务：勾选 "JavaScript API"
4. 配置 Referer 白名单：
   - 开发环境：`localhost`
   - 生产环境：您的域名
5. 复制生成的 AK

### 安装和配置

```bash
# 1. 进入客户端目录
cd client

# 2. 安装依赖
npm install

# 3. 配置环境变量
# 创建 .env 文件并填入您的 AK
echo "VITE_BROWSER_AK=您的浏览器端AK" > .env

# 4. 启动开发服务器
npm run dev
```

访问 `http://localhost:5173/` 即可使用应用。

## 📖 使用指南

### 添加标注点

1. 右键点击地图任意位置
2. 输入标注点名称
3. 在"标注点"标签页查看所有标注点

### 规划路线

1. 点击地图设置起点（显示绿色标记）
2. 再次点击地图设置终点（显示红色标记）
3. 点击"开始算路"按钮
4. 查看路线、距离和预计时间

### 搜索地点

1. 在搜索框输入地点名称
2. 从下拉列表选择地点
3. 地图自动移动到选中位置并设置为起点/终点

### 保存和加载路线

1. 规划好路线后点击"保存此路线"
2. 输入路线名称
3. 在"已保存路线"标签页查看所有路线
4. 点击"加载"按钮恢复历史路线

## 🎯 项目结构

```
client/
├── public/
│   └── test-api.html          # API 功能测试页面
├── src/
│   ├── components/
│   │   └── MapContainer.jsx   # 地图容器组件
│   ├── hooks/
│   │   └── useLocalStorage.js # LocalStorage Hook
│   ├── services/
│   │   └── baiduMapServices.js # 百度地图 API 封装
│   ├── utils/
│   │   └── helpers.js         # 工具函数
│   ├── App.jsx                # 主应用组件
│   ├── App.css                # 样式文件
│   └── main.jsx               # 入口文件
├── .env                       # 环境变量（需自行创建）
├── package.json
└── vite.config.js
```

## 🔧 核心代码说明

### 浏览器端服务层 (`services/baiduMapServices.js`)

封装了百度地图 JavaScript API 的核心功能：

```javascript
// 路线规划
export const calculateDrivingRoute = (map, startPoint, endPoint) => {
  return new Promise((resolve, reject) => {
    const driving = new window.BMap.DrivingRoute(map, {
      onSearchComplete: (results) => {
        // 处理路线结果
      }
    });
    driving.search(startPoint, endPoint);
  });
};

// 地点搜索
export const searchPlace = (query, city = '全国') => {
  return new Promise((resolve, reject) => {
    const local = new window.BMap.LocalSearch(city, {
      onSearchComplete: (results) => {
        // 处理搜索结果
      }
    });
    local.search(query);
  });
};
```

### 地图组件 (`components/MapContainer.jsx`)

负责地图的初始化、事件监听和覆盖物绘制：

- 地图初始化和控件添加
- 点击事件处理（左键/右键）
- 标注点绘制
- 路线绘制

### 主应用 (`App.jsx`)

管理应用状态和业务逻辑：

- 路线规划流程
- 地点搜索
- 标注点管理
- 数据持久化

## 🌐 部署

### 静态网站托管（推荐）

由于是纯前端应用，可以部署到任何静态网站托管服务：

#### Vercel（推荐）

```bash
# 1. 安装 Vercel CLI
npm i -g vercel

# 2. 在 client 目录下部署
cd client
vercel

# 3. 在百度地图控制台添加 Vercel 域名到白名单
# 例如：your-app.vercel.app
```

#### Netlify

```bash
# 1. 构建项目
cd client
npm run build

# 2. 部署 dist 目录到 Netlify
# 或使用 Netlify CLI
npm i -g netlify-cli
netlify deploy --prod --dir=dist
```

#### GitHub Pages

```bash
# 1. 修改 vite.config.js 添加 base
export default defineConfig({
  base: '/your-repo-name/',
  // ...
})

# 2. 构建并部署
npm run build
# 将 dist 目录内容推送到 gh-pages 分支
```

### 部署后配置

**重要**: 部署后需要在百度地图控制台更新 Referer 白名单：

1. 登录 [百度地图控制台](https://lbsyun.baidu.com/apiconsole/key)
2. 找到您的浏览器端 AK
3. 在 Referer 白名单中添加您的部署域名
4. 保存配置

## 🐛 常见问题

### Q: 地图显示 "app不存在或被禁用"

**A**: 这是 AK 配置问题，请检查：

1. AK 类型是否为"浏览器端"（不是服务端）
2. Referer 白名单是否包含 `localhost`（开发）或您的域名（生产）
3. 是否启用了 "JavaScript API" 服务
4. 浏览器是否清除了缓存（Ctrl+Shift+R 强制刷新）

### Q: 路线规划失败

**A**: 可能的原因：

1. 起点或终点未设置
2. 起点和终点距离太远或太近
3. 网络问题导致 API 调用失败
4. 查看浏览器控制台的具体错误信息

### Q: 搜索没有结果

**A**: 请检查：

1. 搜索关键词是否正确
2. 网络连接是否正常
3. 百度地图 API 是否正常加载
4. 浏览器控制台是否有错误

### Q: 数据丢失

**A**: 数据存储在浏览器 LocalStorage 中：

1. 清除浏览器数据会导致数据丢失
2. 隐私模式/无痕模式不会保存数据
3. 不同浏览器的数据是独立的
4. 建议定期导出重要路线（未来功能）

## 📝 开发说明

### 开发模式

```bash
cd client
npm run dev
```

### 构建生产版本

```bash
cd client
npm run build
```

构建产物在 `client/dist` 目录。

### 代码检查

```bash
cd client
npm run lint
```

## 🔗 相关链接

- [百度地图开放平台](https://lbsyun.baidu.com/)
- [JavaScript API 文档](https://lbsyun.baidu.com/index.php?title=jspopular3.0)
- [API 控制台](https://lbsyun.baidu.com/apiconsole/key)
- [常见问题](https://lbsyun.baidu.com/faq/search)

## 📄 许可证

MIT

## 🙏 致谢

- 百度地图开放平台提供的免费 API 服务
- React 和 Vite 团队

---

**注意**: 本项目仅用于学习和个人使用。如需商业使用，请遵守百度地图 API 的使用条款。
