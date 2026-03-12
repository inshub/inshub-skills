#!/usr/bin/env python3
"""
PixPark API - 免费AI图片生成
使用网页内部API或浏览器自动化生成图片
"""

import requests
import time
import json
import os
from typing import Optional, Dict, Any

class PixParkAPI:
    """PixPark AI 图片生成器"""

    def __init__(self):
        self.base_url = "https://pixpark.ai"
        self.api_endpoint = "https://pixpark.ai/api/generate"  # 需要通过抓包确认
        self.session = requests.Session()
        self.session.headers.update({
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
            "Accept": "application/json",
            "Content-Type": "application/json",
        })

    def generate_via_api(self, prompt: str, model: str = "PixPark AI", ratio: str = "9:16") -> Dict[str, Any]:
        """
        通过API生成图片（如果可用）

        注意：此方法需要先通过浏览器F12抓包获取真实的API端点和参数格式

        Args:
            prompt: 图片生成提示词
            model: 使用的模型（默认 PixPark AI）
            ratio: 图片比例（默认 9:16）

        Returns:
            包含图片URL和状态的字典
        """
        print(f"🎨 通过API生成图片...")
        print(f"提示词: {prompt}")
        print(f"模型: {model}")
        print(f"比例: {ratio}")

        # 注意：以下payload格式需要根据实际抓包结果调整
        payload = {
            "prompt": prompt,
            "model": model,
            "ratio": ratio,
            "num_images": 1
        }

        try:
            response = self.session.post(
                self.api_endpoint,
                json=payload,
                timeout=60
            )

            if response.status_code == 200:
                result = response.json()

                # 根据实际API响应格式提取图片URL
                # 假设格式为: {"images": [{"url": "..."}]}
                if "images" in result and len(result["images"]) > 0:
                    image_url = result["images"][0]["url"]
                    return {
                        "status": "success",
                        "image_url": image_url,
                        "method": "api"
                    }
                else:
                    return {
                        "status": "error",
                        "message": "API响应格式不符合预期"
                    }
            else:
                return {
                    "status": "error",
                    "message": f"API请求失败: {response.status_code}"
                }

        except Exception as e:
            return {
                "status": "error",
                "message": f"API调用异常: {str(e)}"
            }

    def download_image(self, image_url: str, output_path: str) -> bool:
        """
        下载图片到本地

        Args:
            image_url: 图片URL
            output_path: 本地保存路径

        Returns:
            下载是否成功
        """
        try:
            print(f"📥 正在下载图片...")
            response = requests.get(image_url, stream=True, timeout=30)

            if response.status_code == 200:
                # 确保输出目录存在
                os.makedirs(os.path.dirname(output_path), exist_ok=True)

                with open(output_path, 'wb') as f:
                    for chunk in response.iter_content(chunk_size=8192):
                        f.write(chunk)

                print(f"✅ 图片已保存: {output_path}")
                return True
            else:
                print(f"❌ 下载失败: {response.status_code}")
                return False

        except Exception as e:
            print(f"❌ 下载异常: {str(e)}")
            return False

    def generate_and_download(
        self,
        prompt: str,
        output_path: Optional[str] = None,
        model: str = "PixPark AI",
        ratio: str = "9:16"
    ) -> Dict[str, Any]:
        """
        生成图片并下载到本地

        Args:
            prompt: 图片生成提示词
            output_path: 本地保存路径（默认为 ./pixpark_<timestamp>.jpeg）
            model: 使用的模型
            ratio: 图片比例

        Returns:
            包含状态、图片URL和本地路径的字典
        """
        # 生成默认输出路径
        if output_path is None:
            timestamp = time.strftime("%Y%m%d_%H%M%S")
            output_path = f"./pixpark_{timestamp}.jpeg"

        # 尝试通过API生成
        result = self.generate_via_api(prompt, model, ratio)

        if result["status"] == "success":
            # 下载图片
            image_url = result["image_url"]
            success = self.download_image(image_url, output_path)

            if success:
                result["local_path"] = output_path
                result["markdown"] = f"![生成的图片]({image_url})"
            else:
                result["status"] = "error"
                result["message"] = "图片下载失败"

        return result


def main():
    """命令行入口"""
    import argparse

    parser = argparse.ArgumentParser(description="PixPark AI 免费图片生成")
    parser.add_argument("prompt", help="图片生成提示词")
    parser.add_argument("--output", "-o", help="输出文件路径")
    parser.add_argument("--model", default="PixPark AI", help="使用的模型")
    parser.add_argument("--ratio", default="9:16", help="图片比例（9:16, 16:9, 1:1等）")

    args = parser.parse_args()

    # 创建API实例
    api = PixParkAPI()

    # 生成并下载图片
    result = api.generate_and_download(
        prompt=args.prompt,
        output_path=args.output,
        model=args.model,
        ratio=args.ratio
    )

    # 输出结果
    if result["status"] == "success":
        print("\n✅ 生成成功！")
        print(f"📸 图片URL: {result['image_url']}")
        print(f"💾 本地路径: {result.get('local_path', 'N/A')}")
        print(f"\n📝 Markdown格式:\n{result.get('markdown', '')}")
    else:
        print(f"\n❌ 生成失败: {result.get('message', '未知错误')}")
        print("\n💡 提示: 如果API不可用，请使用浏览器自动化方案（参考 pixpark_browser.py）")


if __name__ == "__main__":
    main()

