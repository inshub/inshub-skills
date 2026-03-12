# 公众号配图指南

## 封面图设计规范

### 基本参数
- **比例**: 21:9 (建议 3024x1296 像素)
- **格式**: JPEG/PNG
- **风格**: Pixar 3D clay-like 插画

### 构图要求
- **左侧 60-70%**: 干净空间，渐变背景或微妙几何图案（用于放置标题）
- **右侧 30-40%**: 主体视觉元素

### 风格特征
- **质感**: Toy-like texture, soft edges, matte/clay-like materials
- **光线**: Bright and soft lighting, vibrant colors
- **形态**: Soft rounded forms, minimal clay-style 3D look
- **色调**: Pastel tones, warm and modern

### 生成提示词模板

#### 通用模板
```
Pixar 3D clay-like illustration, [主题元素], soft rounded forms, matte finish,
toy-like texture, vibrant pastel colors, bright soft lighting, minimal composition,
clean background on left side, main element on right side, 21:9 ratio
```

## 正文配图设计规范

### 基本参数
- **比例**: 4:3 (建议 1440x1080 像素)
- **格式**: JPEG/PNG
- **风格**: 与封面图完全一致的 Pixar 3D clay-like 插画

### 生成提示词模板

#### 通用模板
```
Pixar 3D clay-like illustration, [场景/元素描述], soft rounded forms,
matte/clay-like materials, bright and soft lighting, vibrant colors,
minimal composition, playful style, 4:3 ratio
```

## 配图生成调用方式

### 使用 pixpark-ai 技能

在生成文章配图时，调用 pixpark-ai 技能：

1. **启动浏览器**: `moltbot gateway start` && `browser action=start profile=clawd`
2. **导航**: `browser action=navigate targetUrl=https://pixpark.ai/zh`
3. **输入提示词**: 使用上述模板生成的提示词
4. **设置比例**: 封面图 21:9，正文配图 4:3
5. **生成并下载**: 等待生成完成后提取图片 URL

## 图片插入格式

```markdown
![封面图](图片URL)

## 正文内容

![正文配图1](图片URL)
*配图描述：温暖治愈的场景，展现主题的积极面*
```
