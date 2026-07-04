# 🤖 Robot Log Analyzer

AI 驱动的机器人日志分析平台 — 上传日志，自动解析、规则匹配、AI 诊断，一站式搞定。

## 架构

```
robot-log-analyzer/
├── backend/              # FastAPI 后端
│   ├── analyzer/
│   │   ├── parser.py     # 日志解析（纯文本 + gzip）
│   │   ├── matcher.py    # YAML 规则引擎
│   │   └── ai.py         # DeepSeek AI 分析
│   ├── rules/            # 规则文件
│   │   ├── general.yaml  # 通用规则
│   │   └── ros.yaml      # ROS 专项规则
│   ├── main.py           # API 入口
│   ├── requirements.txt  # Python 依赖
│   └── config.example.yaml  # 配置模板
├── frontend/             # React 前端
│   ├── src/
│   │   └── components/   # Dashboard, LogViewer, Timeline 等
│   ├── package.json      # Node 依赖
│   └── vite.config.ts
└── .gitignore
```

## 依赖说明

### 后端（Python）

| 包 | 版本 | 用途 |
|---|---|---|
| fastapi | ≥0.110 | Web 框架 |
| uvicorn[standard] | ≥0.29 | ASGI 服务器 |
| pyyaml | ≥6.0 | YAML 配置/规则解析 |
| python-multipart | ≥0.0.9 | 文件上传 |
| openai | ≥1.0 | DeepSeek API 调用 |

依赖文件：[`backend/requirements.txt`](backend/requirements.txt)

### 前端（Node.js）

| 包 | 版本 | 用途 |
|---|---|---|
| react / react-dom | ^19.2 | UI 框架 |
| vite | ^8.1 | 构建工具 |
| tailwindcss | ^4.3 | CSS 框架 |
| recharts | ^3.9 | 图表库 |
| lucide-react | ^1.22 | 图标库 |

依赖文件：[`frontend/package.json`](frontend/package.json)

## 虚拟环境

### 后端虚拟环境

项目使用 Python venv，虚拟环境位于 `backend/venv/`（已加入 `.gitignore`，不会提交到仓库）。

```bash
# 创建虚拟环境（Python 3.10+）
cd backend
python3 -m venv venv

# 激活虚拟环境
source venv/bin/activate      # Linux / macOS / WSL
venv\Scripts\activate         # Windows

# 安装依赖
pip install -r requirements.txt
```

### 前端依赖

前端使用 npm，依赖安装在 `frontend/node_modules/`（已加入 `.gitignore`）。

```bash
cd frontend
npm install
```

## 快速开始

### 1. 配置

```bash
cd backend
cp config.example.yaml config.yaml
# 编辑 config.yaml，填入你的 DeepSeek API key
```

也可以使用环境变量：

```bash
export DEEPSEEK_API_KEY="sk-xxx"
```

### 2. 启动后端

```bash
cd backend
source venv/bin/activate
python main.py
# 默认 http://localhost:8000
```

### 3. 启动前端

```bash
cd frontend
npm run dev
# 默认 http://localhost:5173
```

## 功能

- 📤 **日志上传** — 支持 `.log`、`.txt`、`.gz` 格式
- 🔍 **智能解析** — 自动提取时间戳、日志级别、来源
- 📏 **规则匹配** — YAML 可配置规则（正则），内置 ROS 专项规则
- 🤖 **AI 诊断** — DeepSeek 驱动的智能分析报告
- 📊 **可视化仪表盘** — 错误趋势、时间线、分类统计
- 📥 **结果导出** — 支持导出分析报告

## 规则说明

规则文件在 `backend/rules/` 目录，YAML 格式：

```yaml
rules:
  - name: "odom_timeout"
    pattern: "odom.*timeout|odometry.*stale"
    severity: "warning"
    category: "navigation"
    description: "里程计数据超时"
    enabled: true
```

支持 severity 级别：`critical` / `warning` / `info`

## 配置参考

完整配置项见 [`backend/config.example.yaml`](backend/config.example.yaml)：

| 配置项 | 默认值 | 说明 |
|---|---|---|
| deepseek.api_key | — | DeepSeek API 密钥 |
| deepseek.model | deepseek-chat | 模型名称 |
| deepseek.max_tokens | 2000 | 最大 token 数 |
| deepseek.temperature | 0.3 | 生成温度 |
| rules_dir | rules | 规则目录 |
| upload_dir | uploads | 上传目录 |
| max_upload_mb | 100 | 上传大小限制 |
