---
name: z-images-generation
description: Use when user needs to generate AI images using ModelScope API, requiring specific aspect ratios, custom dimensions, or LoRA model support
---

# ModelScope 图像生成

## Overview

使用 ModelScope API 生成高质量 AI 图像的 Node.js 实现，支持多种预设比例、自定义尺寸和 LoRA 模型扩展。

**核心原则：** 通过异步任务轮询机制处理长时间运行的图像生成任务，支持灵活的尺寸配置和模型扩展。

## When to Use

```dot
digraph when_to_use {
    "需要生成 AI 图像？" [shape=diamond];
    "需要特定比例或尺寸？" [shape=diamond];
    "使用 z-images-generation" [shape=box];
    "使用其他图像工具" [shape=box];

    "需要生成 AI 图像？" -> "需要特定比例或尺寸？";
    "需要特定比例或尺寸？" -> "使用 z-images-generation" [label="是"];
    "需要特定比例或尺寸？" -> "使用其他图像工具" [label="否"];
}
```

**使用场景：**
- 用户需要通过文本提示生成 AI 图像
- 需要特定宽高比（1:1, 16:9, 9:16, 4:3, 3:4, 3:2, 2:3, 21:9）
- 需要自定义图像尺寸
- 需要使用 LoRA 模型扩展功能
- 需要异步任务处理和自动下载

**不适用的场景：**
- 需要实时图像生成（API 是异步的）
- 需要批量处理大量图像（需要考虑 API 限制）
- 需要其他图像编辑功能（裁剪、滤镜等）

## Quick Reference

| 功能 | 命令示例 |
|------|---------|
| 基本生成（1:1） | `node index.js "A golden cat"` |
| 宽屏（16:9） | `node index.js "A landscape" --ratio 16:9` |
| 竖屏（9:16） | `node index.js "A portrait" --ratio 9:16` |
| 自定义尺寸 | `node index.js "Custom" --width 1920 --height 1080` |
| 使用 LoRA | `node index.js "Subject" --loras "repo-id"` |
| 自定义输出 | `node index.js "Cat" --output my_cat.jpg` |

## Aspect Ratios Reference

| 比例 | 分辨率 | 用途 |
|------|--------|------|
| 1:1 | 1024x1024 | 社交媒体头像、正方形图像 |
| 16:9 | 1344x768 | 宽屏视频、桌面壁纸 |
| 9:16 | 768x1344 | 手机竖屏、短视频 |
| 4:3 | 1152x896 | 传统照片、平板 |
| 3:4 | 896x1152 | 手机照片 |
| 3:2 | 1216x832 | 相机照片比例 |
| 2:3 | 832x1216 | 竖版相机照片 |
| 21:9 | 1536x640 | 超宽屏 |

## Implementation

### 配置 API Key

**优先级：** 命令行参数 > 环境变量 > 配置文件

**方式一：命令行参数**
```bash
node index.js "A golden cat" --api-key "your-api-key-here"
```

**方式二：环境变量（推荐）**
```bash
export MODELSCOPE_API_KEY="your-api-key-here"
node index.js "A golden cat"
```

**方式三：配置文件**
1. 复制 `config.example.json` 为 `config.json`
2. 填入你的 API key：
```json
{
  "apiKey": "your-modelscope-api-key-here",
  "model": "Tongyi-MAI/Z-Image-Turbo",
  "defaultRatio": "1:1"
}
```

### 基本使用

```javascript
import { ModelScopeImageGen } from './index.js';

const generator = new ModelScopeImageGen('your-api-key');

const result = await generator.generateImage({
  prompt: 'A golden cat in a garden',
  ratio: '16:9',
  outputPath: 'cat.jpg'
});
```

### 高级选项

```javascript
// 自定义尺寸
await generator.generateImage({
  prompt: 'A sunset',
  width: 1920,
  height: 1080,
  outputPath: 'sunset.jpg'
});

// 使用 LoRA
await generator.generateImage({
  prompt: 'A cute panda',
  loras: 'your-lora-repo-id',
  outputPath: 'panda.jpg'
});

// 多个 LoRAs
await generator.generateImage({
  prompt: 'A styled image',
  loras: {
    'lora-repo-1': 0.6,
    'lora-repo-2': 0.4
  },
  outputPath: 'styled.jpg'
});
```

## Common Mistakes

| 错误 | 原因 | 解决方案 |
|------|------|----------|
| `API key is required` | 未设置 API key | 使用 `--api-key` 参数、设置 `MODELSCOPE_API_KEY` 环境变量或配置 `config.json` |
| `config.json not found` | 配置文件不存在 | 从 `config.example.json` 复制并填入 API key |
| `Timeout waiting for image generation` | 生成时间过长 | 增加 `--timeout` 参数（默认 5 分钟） |
| `Task failed` | 提示词或配置问题 | 检查提示词语法，验证模型 ID 和 LoRA 配置 |
| 下载的图像为空 | 网络问题或 URL 过期 | 检查网络连接，重新生成任务 |

## Architecture

**异步任务流程：**
1. 提交生成任务到 ModelScope API
2. 获取任务 ID
3. 轮询任务状态（默认 5 秒间隔）
4. 任务完成后下载图像
5. 保存到指定路径

**超时保护：** 默认 5 分钟超时，可通过 `--timeout` 参数调整。

## Requirements

- Node.js 18+
- ModelScope API key
- 网络连接（访问 api-inference.modelscope.cn）

## Dependencies

- `axios`: HTTP 请求
- `commander`: CLI 界面
