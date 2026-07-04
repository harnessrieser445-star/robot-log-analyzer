"""日志解析 — 纯文本 + gzip"""

import gzip
import re
from pathlib import Path
from typing import Iterator
from dataclasses import dataclass, field


@dataclass
class LogEntry:
    line_no: int
    raw: str
    timestamp: str | None = None
    level: str | None = None
    source: str | None = None

    def __post_init__(self):
        self.raw = self.raw.strip()
        self.timestamp = self._extract_timestamp()
        self.level = self._extract_level()

    def _extract_timestamp(self) -> str | None:
        patterns = [
            r'\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}',
            r'\w{3}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2}',
            r'\d{2}/\w{3}/\d{4}:\d{2}:\d{2}:\d{2}',
        ]
        for pat in patterns:
            m = re.search(pat, self.raw)
            if m:
                return m.group(0)
        return None

    def _extract_level(self) -> str | None:
        m = re.search(
            r'(?i)\b(EMERG|ALERT|CRIT|CRITICAL|ERR|ERROR|FATAL|WARN|WARNING|'
            r'INFO|NOTICE|DEBUG|TRACE)\b',
            self.raw
        )
        return m.group(1).upper() if m else None

    def to_dict(self) -> dict:
        return {
            "line_no": self.line_no,
            "raw": self.raw,
            "timestamp": self.timestamp,
            "level": self.level,
            "source": self.source,
        }


def parse_file(path: str | Path, max_lines: int | None = None) -> list[LogEntry]:
    path = Path(path)
    entries: list[LogEntry] = []

    opener = gzip.open if path.suffix == '.gz' else open
    mode = 'rt' if path.suffix == '.gz' else 'r'

    with opener(path, mode, encoding='utf-8', errors='replace') as f:
        for line_no, line in enumerate(f, 1):
            if line.strip():
                entries.append(LogEntry(line_no, line))
            if max_lines and len(entries) >= max_lines:
                break

    return entries


def parse_text(text: str) -> list[LogEntry]:
    """从文本字符串解析（用于 API 上传）"""
    entries = []
    for line_no, line in enumerate(text.split('\n'), 1):
        if line.strip():
            entries.append(LogEntry(line_no, line))
    return entries
