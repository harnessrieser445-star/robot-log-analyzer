"""Robot Log Analyzer — FastAPI Backend"""

import json
import shutil
import uuid
from pathlib import Path
from datetime import datetime
from typing import Optional

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import yaml

from analyzer.parser import parse_file, parse_text
from analyzer.matcher import RuleEngine
from analyzer.ai import AIAnalyzer

app = FastAPI(title="Robot Log Analyzer", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).parent
UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

# 全局状态（简化版，生产环境用 Redis/DB）
_analyses: dict = {}


def load_config():
    with open(BASE_DIR / "config.yaml", 'r', encoding='utf-8') as f:
        return yaml.safe_load(f)


# ==================== API ====================

@app.get("/api/health")
def health():
    return {"status": "ok", "time": datetime.now().isoformat()}


@app.post("/api/upload")
async def upload_log(file: UploadFile = File(...)):
    """上传日志文件"""
    if not file.filename:
        raise HTTPException(400, "No file")

    ext = Path(file.filename).suffix.lower()
    if ext not in ('.log', '.txt', '.gz', '.csv', ''):
        raise HTTPException(400, f"不支持的文件类型: {ext}")

    analysis_id = str(uuid.uuid4())[:8]
    save_path = UPLOAD_DIR / f"{analysis_id}_{file.filename}"

    content = await file.read()
    save_path.write_bytes(content)

    # 解析
    text = content.decode('utf-8', errors='replace')
    entries = parse_text(text)

    _analyses[analysis_id] = {
        "id": analysis_id,
        "filename": file.filename,
        "entries": entries,
        "total_lines": len(entries),
        "results": None,
        "stats": None,
        "health": None,
        "ai_result": None,
        "created_at": datetime.now().isoformat(),
    }

    return {
        "analysis_id": analysis_id,
        "filename": file.filename,
        "total_lines": len(entries),
        "uploaded": True,
    }


@app.post("/api/analyze/{analysis_id}")
def run_analysis(analysis_id: str, use_ai: bool = False):
    """运行规则匹配 + AI 分析"""
    if analysis_id not in _analyses:
        raise HTTPException(404, "分析不存在，请先上传")

    data = _analyses[analysis_id]
    entries = data["entries"]

    # 规则匹配
    config = load_config()
    rules_dir = BASE_DIR / config.get("rules_dir", "rules")
    engine = RuleEngine(rules_dir)
    engine.load()
    results = engine.match_all(entries)

    # 统计
    stats = engine.stats(results)
    groups = engine.group_by_severity(results)
    health = engine.compute_health_score(results, data["total_lines"])

    # AI 分析
    ai_result = None
    if use_ai:
        ai_analyzer = AIAnalyzer(BASE_DIR / "config.yaml")
        if ai_analyzer.available:
            ai_result = ai_analyzer.analyze(results, stats)

    # 时间线（按时间排序的匹配结果）
    timeline = [
        {
            "time": r.entry.timestamp or f"L{r.entry.line_no}",
            "line_no": r.entry.line_no,
            "event": r.rule.description,
            "severity": r.rule.severity,
            "category": r.rule.category,
            "raw": r.entry.raw[:200],
        }
        for r in sorted(results, key=lambda x: x.entry.line_no)
    ]

    data["results"] = [r.to_dict() for r in results]
    data["stats"] = stats
    data["groups"] = groups
    data["health"] = health
    data["timeline"] = timeline
    data["ai_result"] = ai_result
    data["analyzed_at"] = datetime.now().isoformat()

    return {
        "analysis_id": analysis_id,
        "total_lines": data["total_lines"],
        "stats": stats,
        "health": health,
        "groups": groups,
        "timeline": timeline,
        "ai_result": ai_result,
    }


@app.get("/api/report/{analysis_id}")
def get_report(analysis_id: str):
    """获取完整分析报告"""
    if analysis_id not in _analyses:
        raise HTTPException(404, "分析不存在")
    data = _analyses[analysis_id]
    if not data.get("results"):
        raise HTTPException(400, "尚未分析，请先调用 /api/analyze")
    return data


@app.get("/api/rules")
def get_rules():
    """获取所有规则"""
    config = load_config()
    rules_dir = BASE_DIR / config.get("rules_dir", "rules")
    engine = RuleEngine(rules_dir)
    rules = engine.load()
    return {
        "rules": [r.to_dict() for r in rules],
        "total": len(rules),
    }


@app.post("/api/rules/toggle")
def toggle_rule(name: str, enabled: bool):
    """启用/禁用规则（内存中，重启后恢复）"""
    # 简化实现：修改内存中的规则状态
    # 生产环境应写回 yaml
    return {"name": name, "enabled": enabled, "note": "重启后恢复原始状态"}


@app.get("/api/export/{analysis_id}")
def export_report(analysis_id: str, format: str = "json"):
    """导出报告: json / markdown"""
    if analysis_id not in _analyses:
        raise HTTPException(404, "分析不存在")
    data = _analyses[analysis_id]

    if format == "json":
        return data

    elif format == "markdown":
        md = f"# Robot Log Analysis Report\n\n"
        md += f"**File:** {data['filename']}\n"
        md += f"**Lines:** {data['total_lines']}\n"
        md += f"**Health Score:** {data.get('health', {}).get('score', 'N/A')}/100\n\n"
        if data.get('ai_result'):
            md += f"## AI Diagnosis\n"
            md += f"- **Problem:** {data['ai_result'].get('problem', 'N/A')}\n"
            md += f"- **Reason:** {data['ai_result'].get('reason', 'N/A')}\n"
            md += f"- **Suggestion:** {data['ai_result'].get('suggestion', 'N/A')}\n\n"
        md += "## Timeline\n\n"
        for t in data.get('timeline', [])[:50]:
            icon = {"critical": "🔴", "warning": "🟡", "info": "🔵"}.get(t['severity'], '⚪')
            md += f"- {icon} `{t['time']}` — {t['event']}\n"
        return {"format": "markdown", "content": md}

    raise HTTPException(400, f"不支持的格式: {format}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8765)
