"""规则引擎 — YAML 规则加载 + 匹配 + 统计"""

import re
import yaml
from pathlib import Path
from dataclasses import dataclass, field

from .parser import LogEntry


@dataclass
class Rule:
    name: str = ""
    pattern: str = ""
    description: str = ""
    severity: str = "info"  # critical / warning / info
    category: str = "other"
    enabled: bool = True
    _compiled: re.Pattern = field(init=False, repr=False)

    def __post_init__(self):
        self._compiled = re.compile(self.pattern)

    def match(self, text: str) -> bool:
        return bool(self._compiled.search(text))

    def to_dict(self) -> dict:
        return {
            "name": self.name,
            "pattern": self.pattern,
            "description": self.description,
            "severity": self.severity,
            "category": self.category,
            "enabled": self.enabled,
        }


@dataclass
class MatchResult:
    entry: LogEntry
    rule: Rule

    def to_dict(self) -> dict:
        return {
            "line_no": self.entry.line_no,
            "raw": self.entry.raw,
            "timestamp": self.entry.timestamp,
            "level": self.entry.level,
            "rule": self.rule.name,
            "severity": self.rule.severity,
            "category": self.rule.category,
            "description": self.rule.description,
        }


class RuleEngine:
    def __init__(self, rules_dir: str | Path = "rules"):
        self.rules_dir = Path(rules_dir)
        self.rules: list[Rule] = []

    def load(self) -> list[Rule]:
        self.rules = []
        if not self.rules_dir.exists():
            return self.rules

        for yaml_file in sorted(self.rules_dir.glob("*.yaml")):
            try:
                with open(yaml_file, 'r', encoding='utf-8') as f:
                    data = yaml.safe_load(f)
                if data and 'rules' in data:
                    for r in data['rules']:
                        self.rules.append(Rule(
                            name=r.get('name', ''),
                            pattern=r.get('pattern', ''),
                            description=r.get('description', ''),
                            severity=r.get('severity', 'info'),
                            category=r.get('category', 'other'),
                            enabled=r.get('enabled', True),
                        ))
            except Exception as e:
                print(f"  ⚠ 加载规则文件失败 {yaml_file}: {e}")

        return self.rules

    def match_all(self, entries: list[LogEntry]) -> list[MatchResult]:
        results = []
        active_rules = [r for r in self.rules if r.enabled]
        for entry in entries:
            for rule in active_rules:
                if rule.match(entry.raw):
                    results.append(MatchResult(entry=entry, rule=rule))
                    entry.source = rule.description
                    break
        return results

    def group_by_severity(self, results: list[MatchResult]) -> dict:
        groups: dict[str, list] = {"critical": [], "warning": [], "info": []}
        for r in results:
            groups.setdefault(r.rule.severity, []).append(r.to_dict())
        return groups

    def stats(self, results: list[MatchResult]) -> dict:
        total = len(results)
        if total == 0:
            return {"total": 0, "by_severity": {}, "by_category": {}}

        sev = {}
        cat = {}
        for r in results:
            sev[r.rule.severity] = sev.get(r.rule.severity, 0) + 1
            cat[r.rule.category] = cat.get(r.rule.category, 0) + 1

        return {"total": total, "by_severity": sev, "by_category": cat}

    def compute_health_score(self, results: list[MatchResult], total_lines: int) -> dict:
        """计算健康分数 0-100"""
        if total_lines == 0:
            return {"score": 100, "status": "N/A"}

        critical = sum(1 for r in results if r.rule.severity == "critical")
        warning = sum(1 for r in results if r.rule.severity == "warning")

        # 每千行 critical 扣 30 分，warning 扣 8 分
        rate_c = critical / total_lines * 1000
        rate_w = warning / total_lines * 1000
        score = max(0, 100 - rate_c * 30 - rate_w * 8)
        score = round(score)

        if score >= 85:
            status = "GOOD"
        elif score >= 60:
            status = "FAIR"
        else:
            status = "POOR"

        return {"score": score, "status": status}
