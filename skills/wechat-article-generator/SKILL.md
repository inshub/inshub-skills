---
name: wechat-article-generator
description: 生成符合爆款公众号风格的文章。支持自由选题，结合 AI 绘图能力生成配图。调用 pixpark-ai 技能生成 Pixar 风格插画。
---

# 公众号文章生成器

## 任务目标
创作符合爆款公众号风格的文章，具备传播潜力。核心能力：
- **自由选题**：支持任意主题
- **爆款标题**：痛点直击、数字清单、反常识、情绪共鸣等类型
- **结构优化**：开篇吸引 → 分论点展开 → 深化论证 → 结尾升华
- **配图生成**：调用 pixpark-ai 生成统一风格的 Pixar 3D clay-like 插画
- **互动设计**：传播金句、讨论引导、转化设计

触发条件：用户需要创作公众号文章时。

## 前置准备
- **依赖**：pixpark-ai 技能（用于生成配图）
- **工具**：浏览器自动化（moltbot gateway）

## 操作步骤

### 标准流程

#### 步骤1：接收选题
- 接收用户提供的任意主题
- 明确目标读者群体
- 识别核心痛点或情感需求

#### 步骤2：生成标题
生成 5-10 个标题选项，包含以下类型：
- **痛点直击型**：直接点出用户痛点
- **数字清单型**：用数字增强可读性
- **反常识型**：颠覆固有认知
- **情绪共鸣型**：引发情感共振
- **疑问好奇型**：激发好奇心

#### 步骤3：设计结构
```
开篇 → 痛点切入 + 情感共鸣
展开 → 3-4个分论点 + 真实案例
深化 → 权威引用 + 数据支撑
结尾 → 升华主题 + 给人希望
```

#### 步骤4：撰写正文
- 段落节奏：每段 2-3 句话
- 情绪曲线：从焦虑切入 → 逐步引导 → 给出希望
- 案例选择：真实、贴近生活
- 语言风格：朴实、真挚、轻盈

#### 步骤5：生成配图
**调用 pixpark-ai 技能**：

1. **封面图**（21:9 比例）
```bash
moltbot gateway start
browser action=start profile=clawd
browser action=navigate targetUrl=https://pixpark.ai/zh
# 输入提示词并设置 21:9 比例
```

2. **正文配图**（4:3 比例）
```bash
# 使用相同的流程，设置 4:3 比例
```

**提示词模板**：
```
Pixar 3D clay-like illustration, [主题元素], soft rounded forms,
matte finish, toy-like texture, vibrant pastel colors, bright soft
lighting, minimal composition, [比例] ratio
```

#### 步骤6：设计互动元素
- **传播金句**：1-3 句易于传播的话
- **讨论引导**：设置开放性问题
- **转化引导**：引导关注、收藏、分享

#### 步骤7：输出完整文章
- 标题（5-10 个选项）
- 封面图（调用 pixpark-ai 生成）
- 正文（含配图）
- 互动元素

### 可选分支
- **已有草稿**：优化标题、结构和语言
- **仅需标题**：只生成标题选项
- **特定风格**：根据用户要求调整风格

## 资源索引
- **配图指导**：见 [references/visual-guide.md](references/visual-guide.md) - 封面和配图风格规范、生成提示词模板

## 注意事项
- **配图调用**：必须调用 pixpark-ai 技能生成配图，保持风格统一
- **视觉统一**：封面图和正文配图使用相同的 Pixar 3D clay-like 风格
- **情绪引导**：从焦虑/困惑切入，最终给人希望和力量
- **案例真实性**：选择贴近生活的真实案例，避免虚构
- **保持原创**：案例和表述要有独特性，避免雷同

## 使用示例

### 示例1：自由选题创作
```
用户：写一篇关于【早起习惯】的文章
输出：
1. 生成 5-10 个标题选项
2. 调用 pixpark-ai 生成封面图（21:9）
3. 撰写正文（调用 pixpark-ai 生成 2-3 张配图）
4. 设计互动元素
```

### 示例2：优化标题
```
用户：帮我优化这篇文章的标题
输出：
1. 分析原文主题和痛点
2. 生成 5-10 个优化后的标题选项
3. 提供 A/B 测试建议
```

## Related Skills

### pixpark-ai
**用途**：生成文章配图

**调用方式**：
```bash
# 启动浏览器
moltbot gateway start
browser action=start profile=clawd

# 导航到 PixPark
browser action=navigate targetUrl=https://pixpark.ai/zh

# 生成封面图（21:9）
# 提示词：Pixar 3D clay-like illustration, [主题], ...
# 比例：21:9

# 生成正文配图（4:3）
# 提示词：Pixar 3D clay-like illustration, [场景], ...
# 比例：4:3
```

**输出格式**：
- 封面图：21:9 比例，左侧留白用于标题
- 正文配图：4:3 比例，与封面风格一致
- 图片 URL：可直接插入文章

**风格要求**：
- Pixar 3D clay-like 插画
- Soft rounded forms
- Matte/clay-like materials
- Bright and soft lighting
- Vibrant pastel colors
