#!/usr/bin/env node
/**
 * ModelScope 图像生成工具 (Node.js 版本)
 * 支持多种比例和自定义尺寸
 */

import axios from 'axios';
import fs from 'fs';
import { program } from 'commander';

// 图片比例配置
const ASPECT_RATIOS = {
  '1:1': { width: 1024, height: 1024 },
  '16:9': { width: 1344, height: 768 },
  '9:16': { width: 768, height: 1344 },
  '4:3': { width: 1152, height: 896 },
  '3:4': { width: 896, height: 1152 },
  '3:2': { width: 1216, height: 832 },
  '2:3': { width: 832, height: 1216 },
  '21:9': { width: 1536, height: 640 },
};

/**
 * 读取配置文件
 */
function loadConfig() {
  const configPath = new URL('./config.json', import.meta.url);
  try {
    if (fs.existsSync(configPath)) {
      const configData = fs.readFileSync(configPath, 'utf-8');
      return JSON.parse(configData);
    }
  } catch (error) {
    // 配置文件不存在或读取失败，忽略
  }
  return {};
}

class ModelScopeImageGen {
  constructor(apiKey, config = {}) {
    this.baseURL = 'https://api-inference.modelscope.cn/';
    this.apiKey = apiKey;
    this.config = config;
    this.timeout = config.timeout || 300000; // 5分钟超时
  }

  /**
   * 解析比例或尺寸
   */
  parseDimensions(ratio, width, height) {
    if (width && height) {
      return { width, height };
    }
    
    if (ratio && ASPECT_RATIOS[ratio]) {
      return ASPECT_RATIOS[ratio];
    }
    
    // 默认 1:1
    return ASPECT_RATIOS['1:1'];
  }

  /**
   * 生成图像
   */
  async generateImage(options = {}) {
    const {
      prompt,
      model = 'Tongyi-MAI/Z-Image-Turbo',
      ratio = '1:1',
      width,
      height,
      loras,
      outputPath = 'result_image.jpg',
      pollInterval = 5000
    } = options;

    if (!prompt) {
      throw new Error('Prompt is required');
    }

    // 解析尺寸
    const dimensions = this.parseDimensions(ratio, width, height);
    console.log(`🎨 Generating image: ${dimensions.width}x${dimensions.height} (${ratio})`);

    // 构建请求数据
    const requestData = {
      model,
      prompt,
      image: {
        width: dimensions.width,
        height: dimensions.height
      }
    };

    // 添加 LoRA 配置
    if (loras) {
      requestData.loras = loras;
    }

    try {
      // 提交异步任务
      console.log('📤 Submitting task...');
      const submitResponse = await axios.post(
        `${this.baseURL}v1/images/generations`,
        requestData,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
            'X-ModelScope-Async-Mode': 'true'
          }
        }
      );

      const taskId = submitResponse.data.task_id;
      console.log(`✅ Task submitted: ${taskId}`);

      // 轮询任务状态
      console.log('⏳ Waiting for completion...');
      return await this.pollTaskStatus(taskId, outputPath, pollInterval);

    } catch (error) {
      if (error.response) {
        console.error('❌ API Error:', error.response.status, error.response.data);
      } else {
        console.error('❌ Error:', error.message);
      }
      throw error;
    }
  }

  /**
   * 轮询任务状态
   */
  async pollTaskStatus(taskId, outputPath, pollInterval) {
    const startTime = Date.now();

    while (true) {
      // 检查超时
      if (Date.now() - startTime > this.timeout) {
        throw new Error('Timeout waiting for image generation');
      }

      try {
        const response = await axios.get(
          `${this.baseURL}v1/tasks/${taskId}`,
          {
            headers: {
              'Authorization': `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json',
              'X-ModelScope-Task-Type': 'image_generation'
            }
          }
        );

        const data = response.data;
        const status = data.task_status;

        console.log(`📊 Status: ${status}`);

        if (status === 'SUCCEED') {
          // 下载图像
          const imageUrl = data.output_images[0];
          console.log('📥 Downloading image...');
          
          const imageResponse = await axios.get(imageUrl, {
            responseType: 'arraybuffer'
          });

          // 保存图像
          fs.writeFileSync(outputPath, imageResponse.data);
          console.log(`✅ Image saved: ${outputPath}`);
          
          return {
            success: true,
            outputPath,
            imageUrl
          };

        } else if (status === 'FAILED') {
          console.error('❌ Image generation failed');
          throw new Error('Task failed');

        }

        // 等待下次轮询
        await this.sleep(pollInterval);

      } catch (error) {
        if (error.response) {
          console.error('❌ Polling error:', error.response.status, error.response.data);
        } else {
          console.error('❌ Polling error:', error.message);
        }
        throw error;
      }
    }
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// CLI 接口
program
  .name('z-images-skills')
  .description('ModelScope image generation tool')
  .version('1.0.0');

program
  .argument('<prompt>', 'Image generation prompt')
  .option('--api-key <key>', 'ModelScope API key (or set MODELSCOPE_API_KEY env var)')
  .option('--model <model>', 'Model ID', 'Tongyi-MAI/Z-Image-Turbo')
  .option('--ratio <ratio>', 'Aspect ratio (1:1, 16:9, 9:16, 4:3, 3:4, 3:2, 2:3, 21:9)', '1:1')
  .option('--width <width>', 'Custom width')
  .option('--height <height>', 'Custom height')
  .option('--loras <loras>', 'LoRA configuration (JSON string or repo ID)')
  .option('--output <path>', 'Output image path', 'result_image.jpg')
  .option('--poll-interval <ms>', 'Poll interval in milliseconds', '5000')
  .option('--timeout <ms>', 'Timeout in milliseconds', '300000')
  .action(async (prompt, options) => {
    try {
      // 获取 API key（优先级：命令行参数 > 环境变量 > 配置文件）
      const fileConfig = loadConfig();
      const apiKey = options.apiKey || process.env.MODELSCOPE_API_KEY || fileConfig.apiKey;
      if (!apiKey) {
        console.error('❌ API key is required. Use --api-key, set MODELSCOPE_API_KEY environment variable, or configure in config.json');
        process.exit(1);
      }

      // 创建生成器
      const generator = new ModelScopeImageGen(apiKey, {
        timeout: parseInt(options.timeout)
      });

      // 解析 LoRA 配置
      let loras = null;
      if (options.loras) {
        try {
          loras = JSON.parse(options.loras);
        } catch {
          loras = options.loras;
        }
      }

      // 生成图像
      await generator.generateImage({
        prompt,
        model: options.model,
        ratio: options.ratio,
        width: options.width ? parseInt(options.width) : undefined,
        height: options.height ? parseInt(options.height) : undefined,
        loras,
        outputPath: options.output,
        pollInterval: parseInt(options.pollInterval)
      });

      console.log('🎉 Done!');

    } catch (error) {
      console.error('❌ Error:', error.message);
      process.exit(1);
    }
  });

// 导出供其他模块使用
export { ModelScopeImageGen, ASPECT_RATIOS };

// 运行 CLI
program.parse();
