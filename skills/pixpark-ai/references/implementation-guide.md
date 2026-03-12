# PixPark AI 实现指南

## 概述

PixPark AI 是一个**免费、免登录、无限制**的AI图像生成平台。由于该平台主要面向普通用户，目前没有官方API，因此需要通过以下两种方式实现：

1. **抓取网页内部API**（推荐，速度最快）
2. **使用浏览器自动化**（备选，更稳定）

---

## 方案一：抓取内部API

### 步骤1：抓包获取真实API

1. 打开浏览器，访问 `https://pixpark.ai/zh`
2. 按 `F12` 打开开发者工具
3. 切换到 **Network (网络)** 面板
4. 输入提示词，点击"生成"按钮
5. 在Network面板中查找生成请求：
   - 查找包含 `generate`、`create`、`image` 等关键词的请求
   - 查看请求的URL、Method（通常是POST）、Headers、Request Payload
   - 查看响应格式（通常是JSON）

### 步骤2：更新API脚本

根据抓包结果，更新 `scripts/pixpark_api.py` 中的以下参数：

```python
# 更新真实的API端点
self.api_endpoint = "https://pixpark.ai/api/v1/generate"  # 替换为真实URL

# 更新请求头（可能需要添加认证token、session等）
self.session.headers.update({
    "Authorization": "Bearer <token>",  # 如果需要
    "X-Session-ID": "<session>",  # 如果需要
})

# 更新请求payload格式
payload = {
    "prompt": prompt,
    "model": "nano-banana",  # 根据实际调整
    "width": 1080,  # 根据比例调整
    "height": 1920,
    # ... 其他必需参数
}
```

### 步骤3：更新响应解析

根据真实API响应格式，更新解析逻辑：

```python
# 假设API返回格式
{
    "success": true,
    "data": {
        "images": [
            {"url": "https://cdn.pixpark.ai/..."}
        ]
    }
}

# 解析代码
if result.get("success"):
    images = result["data"]["images"]
    image_url = images[0]["url"]
```

---

## 方案二：浏览器自动化

当API被Cloudflare拦截或请求失败时，使用浏览器自动化方案。

### 使用Moltbot Browser工具

```bash
# 1. 启动gateway
moltbot gateway start

# 2. 启动浏览器
browser action=start profile=clawd

# 3. 导航到PixPark
browser action=navigate targetUrl=https://pixpark.ai/zh

# 4. 获取页面快照，找到输入框和按钮
browser action=snapshot refs=role

# 5. 输入提示词
browser action=act request='{"kind":"type","ref":"<textbox_ref>","text":"你的提示词"}'

# 6. 设置比例（可选）
browser action=act request='{"kind":"click","ref":"<settings_button_ref>"}'
browser action=act request='{"kind":"click","ref":"<ratio_button_ref>"}'

# 7. 点击生成
browser action=act request='{"kind":"click","ref":"<generate_button_ref>"}'

# 8. 等待图片生成（通常10-30秒）
# 可以通过snapshot检查进度

# 9. 获取图片URL
browser action=act request='{"kind":"evaluate","ref":"<image_ref>","fn":"el => el.src"}'

# 10. 下载图片
curl -o output.jpeg "<image_url>"
```

### 使用Playwright（Python备选方案）

```python
from playwright.sync_api import sync_playwright
import requests

def pixpark_automation(prompt: str, save_path: str = "output.png"):
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # 1. 打开PixPark
        page.goto("https://pixpark.ai/zh")

        # 2. 输入提示词（需要根据实际CSS选择器调整）
        page.fill("textarea[placeholder*='描述']", prompt)

        # 3. 设置比例（可选）
        page.click("button:has-text('高级设置')")
        page.click("button:has-text('9:16')")

        # 4. 点击生成
        page.click("button:has-text('生成图像')")

        # 5. 等待图片出现（最多60秒）
        page.wait_for_selector("img[src*='cdn.pixpark.ai']", timeout=60000)

        # 6. 获取图片URL
        image_url = page.get_attribute("img[src*='cdn.pixpark.ai']", "src")

        # 7. 下载图片
        img_data = requests.get(image_url).content
        with open(save_path, "wb") as f:
            f.write(img_data)

        browser.close()
        return image_url
```

---

## 实现注意事项

### 1. 免登录限制
- PixPark AI 免登录，但可能有频率限制
- 建议添加请求间隔（如每次请求间隔5-10秒）

### 2. Cloudflare保护
- 如果遇到403 Forbidden，说明API被保护
- 解决方案：使用浏览器自动化（方案二）

### 3. 图片URL时效性
- PixPark的图片URL可能有有效期
- 建议立即下载到本地保存

### 4. 生成速度
- 图片生成通常需要10-30秒
- 建议在代码中添加超时处理

### 5. 错误处理
- 添加重试机制（最多3次）
- 捕获异常并提供友好错误信息

---

## 完整工作流示例

```python
from pixpark_api import PixParkAPI

# 创建API实例
api = PixParkAPI()

# 生成图片
result = api.generate_and_download(
    prompt="插画。形态各异的树木，树冠圆润，有球形、椭圆等。树干细长，枝叶纹理细腻。",
    ratio="9:16",
    model="PixPark AI"
)

# 检查结果
if result["status"] == "success":
    print(f"✅ 生成成功！")
    print(f"📸 图片URL: {result['image_url']}")
    print(f"💾 本地路径: {result['local_path']}")
else:
    print(f"❌ 生成失败: {result['message']}")
```

---

## 常见问题

### Q: API返回403错误？
**A:** API被Cloudflare保护，请使用浏览器自动化方案。

### Q: 找不到API端点？
**A:** 在浏览器开发者工具的Network面板中，仔细筛选XHR/Fetch请求。

### Q: 图片生成失败？
**A:** 检查提示词是否违反平台规则，或等待几秒后重试。

### Q: 如何批量生成？
**A:** 添加循环，每次请求间隔5-10秒避免频率限制。

---

## 更新日志

- **2026-03-11**: 初始版本，支持API和浏览器自动化两种方案
