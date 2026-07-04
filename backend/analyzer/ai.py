"""AI 分析 — DeepSeek API"""

import os
import yaml
from pathlib import Path


class AIAnalyzer:
    def __init__(self, config_path: str | Path = "config.yaml"):
        with open(config_path, 'r', encoding='utf-8') as f:
            self.config = yaml.safe_load(f)
        self.client = None
        self.model = self.config.get("deepseek", {}).get("model", "deepseek-chat")

    @property
    def available(self) -> bool:
        key = os.environ.get("DEEPSEEK_API_KEY") or self.config.get("deepseek", {}).get("api_key", "")
        return bool(key) and key not in ("", "***")

    def _ensure_client(self):
        if self.client:
            return
        from openai import OpenAI
        key = os.environ.get("DEEPSEEK_API_KEY") or self.config["deepseek"]["api_key"]
        self.client = OpenAI(api_key=key, base_url="https://api.deepseek.com")

    def analyze(self, results: list, stats: dict) -> dict:
        """返回 AI 分析结果"""
        if not self.available:
            return {"status": "unavailable", "diagnosis": "", "suggestion": ""}

        self._ensure_client()

        critical = [r for r in results if r.rule.severity == "critical"]
        warning = [r for r in results if r.rule.severity == "warning"]

        sample = []
        for mr in critical[:15]:
            sample.append(f"[{mr.rule.severity.upper()}] {mr.entry.raw[:300]}")
        for mr in warning[:8]:
            sample.append(f"[{mr.rule.severity.upper()}] {mr.entry.raw[:300]}")

        prompt = f"""你是机器人系统日志分析专家。根据以下日志诊断问题，用中文回答，JSON格式。

统计: 总匹配{stats['total']}, Critical:{stats['by_severity'].get('critical',0)}, Warning:{stats['by_severity'].get('warning',0)}

关键日志:
{chr(10).join(sample) if sample else '(无)'}

返回严格JSON格式（不要markdown代码块）:
{{"problem":"最严重的问题简述","reason":"可能原因","suggestion":"修复建议"}}"""

        try:
            resp = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=self.config["deepseek"].get("max_tokens", 2000),
                temperature=0.3,
            )
            text = resp.choices[0].message.content.strip()
            # 清理可能的 markdown 包裹
            if text.startswith("```"):
                text = text.split("\n", 1)[1]
                if text.endswith("```"):
                    text = text[:-3]
            import json
            return json.loads(text)
        except Exception as e:
            return {"status": "error", "diagnosis": str(e), "suggestion": ""}
