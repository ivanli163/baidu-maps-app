#!/bin/bash

# Cloudflare 部署脚本
# 部署 Worker 和 Pages

set -e

echo "🚀 开始部署到 Cloudflare..."
echo "================================"

# 检查 wrangler
if ! command -v wrangler &> /dev/null; then
    echo "❌ wrangler 未安装，正在安装..."
    npm install -g wrangler
fi

# 检查登录状态
if ! wrangler whoami &> /dev/null; then
    echo "🔐 需要登录 Cloudflare..."
    echo "请按照提示完成登录"
    wrangler login
fi

echo ""
echo "📦 步骤 1: 部署 Cloudflare Worker (API 代理)"
echo "--------------------------------"

cd cloudflare-worker

# 检查环境变量
if ! wrangler secret list 2>/dev/null | grep -q "BAIDU_API_KEY"; then
    echo ""
    echo "⚠️  需要配置 BAIDU_API_KEY 环境变量"
    read -p "请输入您的百度地图 API Key: " api_key
    
    if [ -z "$api_key" ]; then
        echo "❌ API Key 不能为空"
        exit 1
    fi
    
    echo "$api_key" | wrangler secret put BAIDU_API_KEY
    echo "✅ API Key 已配置"
fi

# 部署 Worker
echo ""
echo "🚀 部署 Worker 到生产环境..."
wrangler deploy --env production

WORKER_URL=$(wrangler deployments list --env production 2>/dev/null | head -1 | awk '{print $NF}' || echo "")
if [ -n "$WORKER_URL" ]; then
    echo "✅ Worker 部署成功: $WORKER_URL"
else
    echo "✅ Worker 部署完成，请在 Cloudflare Dashboard 查看 URL"
fi

cd ..

echo ""
echo "📦 步骤 2: 部署前端到 Cloudflare Pages"
echo "--------------------------------"

cd client

# 构建前端
echo "🔨 构建前端应用..."
npm run build

# 检查是否安装了 pages 插件
if ! wrangler pages --help &> /dev/null; then
    echo "⚠️  Pages CLI 可能需要更新"
fi

# 部署到 Pages
echo ""
echo "🚀 部署前端到 Cloudflare Pages..."
echo "项目名称: baidu-maps-app"
echo ""

# 使用 wrangler pages deploy
wrangler pages deploy dist --project-name=baidu-maps-app || {
    echo ""
    echo "⚠️  如果部署失败，请尝试以下方式："
    echo "1. 在 Cloudflare Dashboard 手动创建 Pages 项目"
    echo "2. 连接 GitHub 仓库自动部署"
    echo "3. 或使用 wrangler pages deploy dist --project-name=baidu-maps-app"
    echo ""
    echo "📁 构建产物在: client/dist/"
    echo "您可以手动上传到 Cloudflare Pages"
}

cd ..

echo ""
echo "✅ 部署完成！"
echo ""
echo "📋 后续步骤："
echo "1. 在 Cloudflare Dashboard 查看 Worker 和 Pages 项目"
echo "2. 更新前端环境变量 VITE_API_BASE_URL 指向 Worker URL"
echo "3. 在百度地图控制台更新 Referer 白名单"
echo "   - Worker URL: *.workers.dev"
echo "   - Pages URL: *.pages.dev"
echo ""

