---
name: pixpark-ai
description: Free AI image generation using PixPark AI (https://pixpark.ai/zh) - a no-login, unlimited AI image generator. Use when users need to generate images via browser automation. The skill uses Moltbot browser tool to navigate to PixPark, input prompts, set ratios (9:16, 16:9, 1:1, etc.), wait for generation, and extract/download images. Works with any prompt (Chinese or English) for illustrations, photos, concept art, social media, wallpapers, etc. Triggered by requests like "用PixPark生成图片", "generate image", "create picture", or specific visual descriptions.
---

# PixPark AI - Free Image Generation via Browser Automation

## Overview

PixPark AI is a **free, no-login, unlimited** AI image generation platform. This skill uses **Moltbot browser automation** to generate images by navigating to https://pixpark.ai/zh, inputting prompts, setting ratios, and downloading generated images.

## Quick Start

### Generate an Image

```bash
# 1. Start the gateway
moltbot gateway start

# 2. Navigate to PixPark
browser action=start profile=clawd
browser action=navigate targetUrl=https://pixpark.ai/zh

# 3. Input prompt and set ratio (9:16, 16:9, 1:1, etc.)
# Get snapshot to find element refs
browser action=snapshot refs=role

# 4. Type prompt into textbox
browser action=act request='{"kind":"type","ref":"<textbox_ref>","text":"your prompt here"}'

# 5. Set ratio (optional, defaults to current setting)
browser action=act request='{"kind":"click","ref":"<settings_button_ref>"}'
browser action=act request='{"kind":"click","ref":"<ratio_button_ref>"}'  # e.g., 9:16

# 6. Click generate
browser action=act request='{"kind":"click","ref":"<generate_button_ref>"}'

# 7. Wait for generation (10-30 seconds)
# Check progress with snapshot

# 8. Extract image URLs
browser action=act request='{"kind":"evaluate","ref":"<image_ref>","fn":"el => el.src"}'

# 9. Download images
curl -o output.jpeg "<image_url>"
```

### Using the Provided Script

```bash
# Quick generation with defaults
./scripts/pixpark_generate.sh "美丽的风景画" "9:16" "/tmp/pixpark"

# The script will:
# 1. Check if gateway is running
# 2. Navigate to PixPark
# 3. Input your prompt
# 4. Set the ratio
# 5. Click generate
# 6. Wait for completion
# 7. Extract and download images
```

## Workflow: Complete Image Generation

This is the **actual working workflow** tested on PixPark AI:

### Step 1: Start Browser

```bash
# Ensure gateway is running first
moltbot gateway start

# Start browser with clawd profile
browser action=start profile=clawd
```

**Expected output:**
```
{
  "enabled": true,
  "profile": "clawd",
  "running": true,
  "cdpPort": 18800,
  "cdpUrl": "http://127.0.0.1:18800"
}
```

### Step 2: Navigate to PixPark

```bash
browser action=navigate targetUrl=https://pixpark.ai/zh
```

**Expected output:**
```
{
  "ok": true,
  "targetId": "DA16112BE760D3BA1E3BAAA58C01CD7D",
  "url": "https://pixpark.ai/zh"
}
```

### Step 3: Get Page Snapshot

```bash
browser action=snapshot refs=role
```

This returns the page structure with element refs like:
- `ref=e70` - Textbox for prompt input
- `ref=e87` - Advanced settings button
- `ref=e98` - Generate button

### Step 4: Input Prompt

```bash
browser action=act request='{
  "kind": "type",
  "ref": "e70",
  "text": "插画。形态各异的树木，树冠圆润，有球形、椭圆等。树干细长，枝叶纹理细腻。配色以不同层次的绿为主，点缀黄、蓝、红等色，清新自然。画面质感柔和，似绒面质感。树木错落站位，疏密得当，营造出静谧且富有生机的森林氛围，仿佛能让人嗅到森林中清新的空气。"
}'
```

### Step 5: Set Ratio (Optional)

Click "高级设置" (Advanced Settings):
```bash
browser action=act request='{"kind":"click","ref":"e87"}'
```

Then select ratio (e.g., 9:16):
```bash
browser action=act request='{"kind":"click","ref":"e310"}'
```

Available ratios: `16:9`, `3:2`, `4:3`, `1:1`, `3:4`, `2:3`, `9:16`

### Step 6: Click Generate

```bash
browser action=act request='{"kind":"click","ref":"e98"}'
```

### Step 7: Wait for Generation

Wait 10-30 seconds for images to generate. Check progress:

```bash
# Take snapshot to see progress
browser action=snapshot refs=role

# Look for progress indicators like:
# - generic: 16% (progress)
# - generic: 100% (complete)
```

### Step 8: Extract Image URLs

Once generation is complete, extract image URLs:

```bash
# For first image
browser action=act request='{"kind":"evaluate","ref":"e463","fn":"el => el.src"}'

# Returns: "https://cdn.pixpark.ai/images/2026/03/11/a8304af31c614852bb7b38ada5993779.jpeg"

# For second image
browser action=act request='{"kind":"evaluate","ref":"e471","fn":"el => el.src"}'

# For third image
browser action=act request='{"kind":"evaluate","ref":"e479","fn":"el => el.src"}'

# For fourth image
browser action=act request='{"kind":"evaluate","ref":"e487","fn":"el => el.src"}'
```

### Step 9: Download Images

```bash
# Download each image
curl -o forest_image_1.jpeg "https://cdn.pixpark.ai/images/2026/03/11/a8304af31c614852bb7b38ada5993779.jpeg"
curl -o forest_image_2.jpeg "https://cdn.pixpark.ai/images/2026/03/11/c46c854c9b994c3c8a75702cf3511307.jpeg"
curl -o forest_image_3.jpeg "https://cdn.pixpark.ai/images/2026/03/11/c1de8cd61128431f91cf304a5f7539fa.jpeg"
curl -o forest_image_4.jpeg "https://cdn.pixpark.ai/images/2026/03/11/95ecfd6ea3824d0eb00bd8f9a8c5aab7.jpeg"
```

## Real Example: Forest Illustration

**Prompt:**
```
插画。形态各异的树木，树冠圆润，有球形、椭圆等。树干细长，枝叶纹理细腻。配色以不同层次的绿为主，点缀黄、蓝、红等色，清新自然。画面质感柔和，似绒面质感。树木错落站位，疏密得当，营造出静谧且富有生机的森林氛围，仿佛能让人嗅到森林中清新的空气。
```

**Settings:**
- Ratio: 9:16
- Model: PixPark AI (default)
- Quantity: 4 images

**Result:**
- ✅ 4 images generated successfully
- 📸 Image size: ~75-90KB each
- ⏱️ Generation time: ~20 seconds
- 🔗 URLs returned and downloaded

## Element Reference Guide

Based on actual PixPark page structure:

| Element | Ref | Description |
|---------|-----|-------------|
| Textbox | e70 | Prompt input field |
| Settings button | e87 | Advanced settings (ratio selection) |
| Generate button | e98 | Main generate button |
| Image 1 | e463 | First generated image |
| Image 2 | e471 | Second generated image |
| Image 3 | e479 | Third generated image |
| Image 4 | e487 | Fourth generated image |
| Ratio 16:9 | e292 | 16:9 ratio button |
| Ratio 9:16 | e310 | 9:16 ratio button |
| Ratio 1:1 | e301 | 1:1 ratio button |

**Note:** Element refs may change when page reloads. Always get fresh snapshot before referencing elements.

## Prompting Best Practices

### Good Prompts (Real Examples)

```
✅ "插画。形态各异的树木，树冠圆润，有球形、椭圆等。树干细长，枝叶纹理细腻。配色以不同层次的绿为主，点缀黄、蓝、红等色，清新自然。画面质感柔和，似绒面质感。树木错落站位，疏密得当，营造出静谧且富有生机的森林氛围，仿佛能让人嗅到森林中清新的空气。"

✅ "cyberpunk city at night, neon lights, rain, high detail, realistic"

✅ "beautiful landscape, mountains, sunset, warm colors, peaceful atmosphere"

✅ "cute cartoon cat, colorful, simple background, children's book style"
```

### Prompt Structure

1. **Medium/Style** (插画, photo, concept art, cartoon, etc.)
2. **Subject** (main subject or scene)
3. **Details** (specific visual elements)
4. **Colors** (color scheme and palette)
5. **Texture/Material** (绒面质感, smooth, rough, etc.)
6. **Composition** (树木错落站位, positioning)
7. **Mood/Atmosphere** (静谧, energetic, mysterious)
8. **Technical specs** (high detail, 4k, etc.)

## Common Issues and Solutions

### Issue: Element ref not found
**Cause:** Page reloaded, refs changed
**Solution:** Get fresh snapshot before each action

### Issue: Generation stuck at xx%
**Cause:** Server overload or network issue
**Solution:** Wait longer or restart browser and try again

### Issue: "生成图像" button disabled
**Cause:** Prompt empty or generation in progress
**Solution:** Ensure prompt is entered, wait for current generation to complete

### Issue: Can't extract image URL
**Cause:** Image not fully loaded or wrong ref
**Solution:** Wait a few seconds, get fresh snapshot, verify image ref

## Supported Ratios

| Ratio | Dimensions | Use Case |
|-------|-----------|----------|
| 9:16 | 1080x1920 | Phone wallpaper, portrait |
| 16:9 | 1920x1080 | YouTube thumbnail, landscape |
| 1:1 | 1080x1080 | Instagram post, square |
| 3:4 | 1080x1440 | Instagram portrait |
| 4:3 | 1440x1080 | Standard photo |
| 3:2 | 1080x720 | Classic photo |

## Tips

1. **Always get fresh snapshot** before referencing elements - refs change on page reload
2. **Wait for generation** - takes 10-30 seconds, don't rush
3. **Use detailed prompts** - more detail = better results
4. **Download immediately** - CDN URLs may expire over time
5. **Check progress** - use snapshot to see generation percentage
6. **Test different ratios** - find what works for your use case
7. **Save image URLs** - extracted URLs can be shared directly

## Return Results

When using this skill, return results in this format:

```markdown
✅ **PixPark AI 图片生成完成！**

**📸 生成信息：**
- 提示词: [prompt]
- 比例: [ratio]
- 数量: [number]张
- 生成时间: [duration]

**🔗 图片链接：**
1. [image_url_1]
2. [image_url_2]
3. [image_url_3]
4. [image_url_4]

**💾 本地保存：**
- [local_path_1]
- [local_path_2]
- [local_path_3]
- [local_path_4]
```

## Resources

### scripts/
- **pixpark_generate.sh** - Bash wrapper for quick generation
- **pixpark_browser.py** - Python script for browser automation (optional, if implemented)

### references/
- **implementation-guide.md** - Detailed implementation guide with API capture steps

## Advantages of This Approach

✅ **No login required** - Completely free
✅ **Unlimited generations** - No daily limits
✅ **High quality** - Up to 1K resolution
✅ **Multiple ratios** - 9:16, 16:9, 1:1, etc.
✅ **4 images at once** - Generate multiple options
✅ **Chinese optimized** - Great for Chinese prompts
✅ **Browser automation** - Works reliably without API

## Related Skills

- **image-gen** - Advanced image generation with multiple paid models (Midjourney, Flux, etc.)
- **blog-writer** - Generate blog posts with AI images
- **wechat-publisher** - Publish articles with generated images to WeChat
