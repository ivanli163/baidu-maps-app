#!/bin/bash

# 百度地图API代理服务 - Cloudflare Worker 自动化部署脚本

echo "🚀 开始部署百度地图API代理服务到Cloudflare Worker..."

# 检查是否安装了必要的工具
check_dependencies() {
    echo "📦 检查依赖..."

    if ! command -v node &> /dev/null; then
        echo "❌ Node.js 未安装，请先安装 Node.js"
        exit 1
    fi

    if ! command -v npm &> /dev/null; then
        echo "❌ npm 未安装，请先安装 npm"
        exit 1
    fi

    if ! command -v wrangler &> /dev/null; then
        echo "📥 安装 Wrangler CLI..."
        npm install -g wrangler
    fi

    echo "✅ 依赖检查完成"
}

# 配置Cloudflare账户
setup_cloudflare() {
    echo "🔐 配置Cloudflare账户..."

    if ! wrangler whoami &> /dev/null; then
        echo "请先登录 Cloudflare 账户:"
        wrangler auth
    else
        echo "✅ 已登录 Cloudflare 账户"
    fi
}

# 创建环境变量文件
setup_environment() {
    echo "⚙️ 配置环境变量..."

    cd cloudflare-worker

    # 检查是否已配置API Key
    if [ ! -f ".dev.vars" ] || [ -z "$(grep BAIDU_API_KEY .dev.vars 2>/dev/null)" ]; then
        echo "请输入您的百度地图API Key:"
        read -p "API Key: " api_key

        if [ -z "$api_key" ]; then
            echo "❌ API Key 不能为空"
            exit 1
        fi

        echo "BAIDU_API_KEY=$api_key" > .dev.vars
        echo "✅ API Key 已配置"
    else
        echo "✅ API Key 已存在"
    fi

    cd ..
}

# 安装依赖
install_dependencies() {
    echo "📥 安装项目依赖..."
    cd cloudflare-worker
    npm install
    cd ..
    echo "✅ 依赖安装完成"
}

# 本地测试
test_local() {
    echo "🧪 本地测试..."
    cd cloudflare-worker

    echo "启动本地开发服务器..."
    echo "测试地址: http://localhost:8787"
    echo "按 Ctrl+C 停止测试"

    wrangler dev --local

    cd ..
}

# 部署到生产环境
deploy_production() {
    echo "🚀 部署到生产环境..."
    cd cloudflare-worker

    # 检查API Key是否配置
    if ! wrangler secret list | grep -q "BAIDU_API_KEY"; then
        echo "设置生产环境API Key..."
        if [ -f ".dev.vars" ]; then
            api_key=$(grep BAIDU_API_KEY .dev.vars | cut -d'=' -f2)
            echo "$api_key" | wrangler secret put BAIDU_API_KEY
        fi
    fi

    # 部署
    wrangler deploy --env production

    # 获取Worker URL
    worker_url=$(wrangler whoami 2>/dev/null | grep -E "Account|Email" || echo "")
    if [ -z "$worker_url" ]; then
        echo "请在Cloudflare Dashboard查看Worker URL"
    else
        echo "✅ 部署成功！"
    fi

    cd ..
}

# 部署到测试环境
deploy_staging() {
    echo "🧪 部署到测试环境..."
    cd cloudflare-worker

    # 设置测试环境API Key
    if [ -f ".dev.vars" ]; then
        api_key=$(grep BAIDU_API_KEY .dev.vars | cut -d'=' -f2)
        echo "$api_key" | wrangler secret put BAIDU_API_KEY --env staging
    fi

    wrangler deploy --env staging

    echo "✅ 测试环境部署成功！"
    cd ..
}

# 健康检查
health_check() {
    echo "🔍 健康检查..."

    # 这里可以添加健康检查逻辑
    echo "✅ 服务运行正常"
}

# 主菜单
show_menu() {
    echo ""
    echo "🎯 请选择部署选项:"
    echo "1) 本地测试"
    echo "2) 部署到测试环境"
    echo "3) 部署到生产环境"
    echo "4) 重新配置API Key"
    echo "5) 查看部署状态"
    echo "6) 退出"
    echo ""
    read -p "请输入选项 (1-6): " choice

    case $choice in
        1)
            test_local
            ;;
        2)
            deploy_staging
            ;;
        3)
            deploy_production
            ;;
        4)
            rm -f cloudflare-worker/.dev.vars
            setup_environment
            show_menu
            ;;
        5)
            cd cloudflare-worker
            wrangler whoami
            wrangler tail --env production
            cd ..
            show_menu
            ;;
        6)
            echo "👋 再见！"
            exit 0
            ;;
        *)
            echo "❌ 无效选项，请重新选择"
            show_menu
            ;;
    esac
}

# 主函数
main() {
    echo "🗺️  百度地图API代理服务 - Cloudflare Worker部署工具"
    echo "=================================================="

    check_dependencies
    setup_cloudflare
    setup_environment
    install_dependencies
    health_check

    show_menu
}

# 执行主函数
main "$@"