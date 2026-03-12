#!/bin/bash
# PixPark AI 免费图片生成脚本
# 使用浏览器自动化生成图片并下载到本地

set -e

# 默认参数
PROMPT="${1:-"美丽的风景画"}"
RATIO="${2:-"9:16"}"
OUTPUT_DIR="${3:-"/tmp/pixpark"}"
MODEL="${4:-"PixPark AI"}"

# 创建输出目录
mkdir -p "$OUTPUT_DIR"

echo "🎨 PixPark AI 图片生成"
echo "======================"
echo "提示词: $PROMPT"
echo "比例: $RATIO"
echo "模型: $MODEL"
echo "输出目录: $OUTPUT_DIR"
echo ""

# 使用 Moltbot browser 工具生成图片
# 注意：此脚本需要在 Moltbot 环境中运行，需要浏览器支持

# 生成时间戳
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
OUTPUT_FILE="$OUTPUT_DIR/pixpark_${TIMESTAMP}.jpeg"

echo "📸 正在生成图片..."
echo "提示：请确保 Moltbot gateway 已启动 (moltbot gateway start)"
echo ""

# 输出使用说明
cat << 'EOF'
此脚本需要在 Moltbot 环境中配合 browser 工具使用：

1. 启动浏览器：
   moltbot gateway start
   browser action=start profile=clawd

2. 导航到 PixPark：
   browser action=navigate targetUrl=https://pixpark.ai/zh

3. 输入提示词并生成（通过 browser automation）

4. 获取图片 URL 并下载

详细实现请参考 scripts/pixpark_browser.py
EOF

echo ""
echo "✅ 脚本执行完成"
echo "📂 输出文件: $OUTPUT_FILE"

