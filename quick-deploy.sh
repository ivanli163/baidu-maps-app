#!/bin/bash

# 快速部署脚本

echo "🚀 百度地图应用 - 快速部署"
echo "================================"

# 检查构建产物
if [ ! -d "client/dist" ]; then
    echo "📦 构建前端应用..."
    cd client
    npm run build
    cd ..
fi

echo "✅ 构建完成！"
echo ""
echo "📦 构建产物位置: client/dist/"
echo ""
echo "🌐 部署选项:"
echo "1. 本地预览 (已启动在 http://localhost:4173)"
echo "2. 使用 Vercel: npm i -g vercel && vercel"
echo "3. 使用 Netlify: npm i -g netlify-cli && netlify deploy --prod --dir=client/dist"
echo "4. 手动上传 client/dist 目录到任何静态托管服务"
echo ""
echo "📝 部署前请确保:"
echo "   - 已配置 client/.env 文件（参考 client/.env.example）"
echo "   - 已在百度地图控制台配置 Referer 白名单"
echo "   - 已配置后端服务器（如需要）"

