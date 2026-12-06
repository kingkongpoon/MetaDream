# MetaDream Backend

基于 **FastAPI + LangChain Agent** 的对话后端：主 agent 使用 OpenAI 兼容的大语言模型，并可委派独立配置的视觉模型与多模态模型处理特定任务。项目与对话共用同一个 **`project_id`**：每个项目对应一段多轮对话和一个 `workspace/<project_id>/` 工作目录，数据保存在 `backend/` 下的 SQLite 文件中。

## 启动

```bash
cd backend
uv sync
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
# 编辑 .env，填入 OPENAI_API_KEY
uv run uvicorn main:app --reload --port 8000
```

启动后：

- 接口文档：`http://127.0.0.1:8000/docs`
- 健康检查：`GET /health`

首次启动会自动创建 SQLite 文件（默认 `backend/chat.db`，可用 `SQLITE_PATH` 修改），并建好 `projects`、`messages` 两张表；旧版 `conversations` 表结构会在启动时自动迁移（原 `conversation_id` 即现在的 `project_id`）。

## 接口

### 发送消息（多轮对话）

`POST /api/chat`

```json
{ "message": "你好，帮我做一个在线花店网站" }
```

响应：

```json
{
  "project_id": "a1b2c3d4e5",
  "reply": "好的，我先为你搭建……",
  "project": {
    "id": "13e5ff19bc794b6290aeb854a401f4fa",
    "name": "你好，帮我做一个在线",
    "created_at": "2026-12-04T12:00:00Z",
    "updated_at": "2026-12-04T12:00:00Z"
  }
}
```

首次调用（不传 `project_id`）时自动创建项目：项目名取聊天内容前 10 个字符，同时创建 `workspace/<project_id>/` 工作目录。

后续轮次带上 `project_id` 即可延续上下文：

```json
{ "message": "再加一个会员计划页面", "project_id": "a1b2c3d4e5" }
```

服务端会把该项目的历史消息一并交给 LangChain Agent，并把用户消息和回复都写入 SQLite。

### 项目

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/api/projects?name=...` | 新建空项目（也可不调用，聊天时自动创建） |
| `GET` | `/api/projects` | 项目列表（按更新时间倒序） |
| `GET` | `/api/projects/{project_id}` | 项目详情，含完整对话消息记录 |
| `DELETE` | `/api/projects/{project_id}` | 删除项目及其消息（级联） |

```bash
curl -X POST http://127.0.0.1:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"你好，帮我做一个在线花店网站"}'
```

浏览器跨域默认允许 Vite 开发地址（`http://localhost:5173`、`http://127.0.0.1:5173`），可用 `CORS_ORIGINS` 覆盖。

### 站点分析

后端按数据类型拆成三个接口，分别读取 `backend/otel/data/` 下的三个文件：

| 接口 | 数据文件 | 内容 |
| --- | --- | --- |
| `GET /api/analytics/site` | `traces.json` | 调用链、请求数、延迟分位、接口明细 |
| `GET /api/analytics/metrics` | `metrics.json` | 请求耗时直方图、接口指标、活跃请求 |
| `GET /api/analytics/logs` | `logs.json` | 日志记录、级别分布 |

每次请求都会重新读取文件，前端点击「刷新」即可拿到最新内容。文件由 OpenTelemetry 导出，格式为 OTLP JSON，支持单个 JSON 对象或 NDJSON（每行一个导出批次）。

```bash
curl http://127.0.0.1:8000/api/analytics/site
curl http://127.0.0.1:8000/api/analytics/metrics
curl http://127.0.0.1:8000/api/analytics/logs
```

**traces（/site）**

聚合 `resourceSpans` 中的 span：

- HTTP 服务端 span（`kind=2`）：记录 `http.request.method`、`http.route`、`url.path`、`http.response.status_code` 等属性。
- FastAPI 内部 span：`fastapi.dependencies`、`fastapi.endpoint`、`fastapi.serialization`，用于还原调用链耗时构成。

| 字段 | 说明 |
| --- | --- |
| `meta` | 服务名、实例 ID、SDK/自动埋点版本、文件更新时间、采集窗口 |
| `summary` | 请求数、trace 数、span 数、接口数、错误数、成功率、平均 / P50 / P95 / 最大延迟、每秒请求数 |
| `series` | 按采集窗口切成约 18 个时间桶，返回每桶请求数、错误数、平均与最大延迟 |
| `routes` | 按「HTTP 方法 + 路由」聚合的请求数、错误数、平均 / P50 / P95 / 最小 / 最大延迟与状态码分布 |
| `span_breakdown` | 内部 span 按名称汇总的次数、平均 / 最大耗时与耗时占比 |
| `traces` | 调用链列表；每条包含根请求信息与 span 瀑布数据（层级、相对起点、耗时、OTLP 属性） |

- 请求数、延迟和状态码只统计 HTTP 服务端 span；内部 span 不重复计数。
- 成功率 = `(请求数 - 错误数) / 请求数`；状态码 ≥ 500 或 span status 为 ERROR 记为错误。
- 延迟分位采用 nearest-rank 方式计算。

**metrics（/metrics）**

聚合 `resourceMetrics` 中的 `http.server.request.duration` 直方图与 `http.server.active_requests`：

| 字段 | 说明 |
| --- | --- |
| `meta` | 服务名、实例 ID、SDK 版本、文件更新时间与采集窗口 |
| `summary` | 请求总数、接口数、错误数、成功率、平均 / P50 / P95 / 最小 / 最大耗时、活跃请求数 |
| `buckets` | 请求耗时直方图区间（毫秒）与每个区间的请求数 |
| `routes` | 按「HTTP 方法 + 路由」聚合的请求数、总耗时、平均 / 最小 / 最大耗时与状态码分布 |
| `active` | 最近一次采样的活跃请求数，按 HTTP 方法拆分 |

- 指标为 OTLP 累计（cumulative）时按属性键保留最新批次；增量（delta）时跨批次累加。
- P50 / P95 由直方图桶估算，不是精确分位值。
- `http.server.active_requests` 取每个方法的最新值。

**logs（/logs）**

解析 `resourceLogs` 中的 `logRecords`：

| 字段 | 说明 |
| --- | --- |
| `meta` | 服务名、实例 ID、SDK 版本、文件更新时间与日志时间范围 |
| `summary` | 日志总数、返回条数、错误 / 警告 / 信息 / 调试数量 |
| `severities` | 按 `severityText` 统计的级别分布 |
| `logs` | 最近的日志记录（最多 500 条），含时间、级别、正文、属性、trace / span ID |

- `logs.json` 为空文件时返回空结果，不视为错误。
- 错误统计包含 `ERROR` 与 `FATAL`；警告统计 `WARN`。

**通用规则**

- 文件路径固定为 `backend/otel/data/`；`backend/otel/` 已在 `.gitignore` 中，需要单独放置导出文件。
- 后端不需要额外的 OpenTelemetry Python 依赖，仅使用标准库解析 JSON。
- 文件不存在返回 `404`；`traces.json` / `metrics.json` 无法解析或没有有效数据返回 `422`。
- 没有独立数据库或缓存：三个 JSON 文件是唯一数据源，适合演示和离线分析；实时采集、时间范围筛选与历史留存暂未实现。

### API 访问日志

`backend/app/access_log.py` 中的 `AccessLogMiddleware` 会为每个 HTTP 请求输出一行日志，包含客户端地址、方法、路径（含查询参数）、状态码和耗时：

```text
2026-12-06 18:04:58 INFO [metadream.access] 127.0.0.1 GET /api/analytics/metrics -> 200 3.66ms
```

异常请求会以 `logger.exception` 记录完整堆栈并返回 `500`。日志输出到标准输出，随 uvicorn 控制台一起显示。

## 对话工作区（workspace）

每个项目对应 `backend/workspace/<project_id>/` 目录，新建项目时自动创建。

Agent 配备了 4 个工作区工具，**全部限定在该目录内**：

| 工具 | 作用 |
| --- | --- |
| `write_file` | 写入文件（自动创建父目录，越界路径直接拒绝） |
| `read_file` | 读取文本文件（超过 200KB 截断） |
| `list_files` | 列出目录内容 |
| `run_command` | 执行 shell 命令，`cwd` 固定为项目目录，超时 120 秒，输出截断 |

主 agent 还额外拥有两个委派工具，用于把特定任务交给独立配置的子模型：

| 工具 | 作用 |
| --- | --- |
| `ask_vision_agent` | 把图像识别、截图/界面分析等视觉任务交给视觉模型 |
| `ask_multimodal_agent` | 把图文结合、复杂界面理解等多模态任务交给多模态模型 |

视觉/多模态 agent 同样可以使用上述 4 个工作区工具；两者均为可选配置，未配置时对应工具会返回不可用提示，不影响主 agent 正常工作。

工作区根目录可用 `WORKSPACE_DIR` 环境变量修改（相对路径以 `backend/` 为基准），整个 `workspace/` 已加入 `.gitignore`。

注意：`run_command` 通过固定 `cwd` 限定默认工作目录，文件类工具做了严格的路径越界校验；它不是完整的系统级沙箱，请勿用于不可信输入。

## 目录结构

```
backend/
├── main.py              # FastAPI 应用入口、CORS、访问日志、启动时初始化数据库
├── app/
│   ├── access_log.py    # API 访问日志中间件
│   ├── config.py        # 环境变量配置（三个 agent 独立模型配置）
│   ├── prompts.py       # 主 agent 与子 agent 的系统提示词 Middleware
│   ├── agent.py         # 主 Agent（模型、工具、流式调用）
│   ├── agent_runtime.py # 模型构建、子 agent 构建与运行
│   ├── agent_delegation.py # 主 agent 委派视觉/多模态 agent 的工具
│   ├── agent_tools.py   # 限定在项目工作区内的文件/命令工具
│   ├── database.py      # SQLite 连接、建表与旧结构迁移
│   ├── workspace.py     # workspace/<project_id> 目录与路径越界校验
│   ├── chat/
│   │   ├── schemas.py   # 聊天请求/响应模型
│   │   ├── service.py   # 对话编排：建项目、读写历史、调用 Agent
│   │   └── router.py    # POST /api/chat
│   ├── projects/
│   │   ├── schemas.py   # 项目与消息模型
│   │   ├── repository.py# 项目、消息的 SQLite 读写
│   │   ├── service.py   # 项目查询/删除
│   │   └── router.py    # /api/projects 路由
│   └── analytics/
│       ├── schemas.py   # 站点分析响应模型
│       ├── common.py    # OTLP 通用解析（属性、时间、NDJSON）
│       ├── service.py   # 解析并聚合 traces.json
│       ├── metrics.py   # 解析 metrics.json 直方图与活跃请求
│       ├── logs.py      # 解析 logs.json 日志记录
│       └── router.py    # /api/analytics/{site,metrics,logs}
├── otel/data/           # OpenTelemetry 导出的 traces / metrics / logs
├── workspace/           # 各项目的工作目录（已 gitignore）
└── chat.db              # 运行时生成的 SQLite 文件（已 gitignore）
```

## 配置

所有配置都在 `backend/.env` 中维护（已加入 `.gitignore`），默认值与说明参考 `.env.example`。**系统环境变量优先于 `.env`**：同名环境变量已存在时（例如 `OPENAI_API_KEY`），`.env` 中留空或填写值都不会覆盖它，代码直接读取环境变量的值。主大语言模型配置必填；视觉/多模态模型为可选配置，**仅 `MODEL` 留空即视为不启用对应 agent**，填好模型名后会自动启用。修改配置后需重启后端生效。

| 变量 | 说明 |
| --- | --- |
| `OPENAI_API_KEY` | 主模型 API Key；可留空，留空时读取同名系统环境变量 |
| `OPENAI_BASE_URL` | 必填，兼容接口地址 |
| `OPENAI_MODEL` | 必填，模型名 |
| `OPENAI_TEMPERATURE` | 模型温度，默认 `0.7` |
| `OPENAI_TIMEOUT` | 单次请求超时秒数，默认 `60` |
| `OPENAI_MAX_RETRIES` | 请求失败重试次数，默认 `2` |
| `OPENAI_ENABLE_THINKING` | 是否开启思考过程，默认 `true` |
| `OPENAI_VISION_API_KEY` | 视觉模型 API Key；可留空，留空时读取同名系统环境变量 |
| `OPENAI_VISION_BASE_URL` | 视觉模型接口地址 |
| `OPENAI_VISION_MODEL` | 视觉模型名 |
| `OPENAI_VISION_TEMPERATURE` | 视觉模型温度，默认 `0.7` |
| `OPENAI_VISION_TIMEOUT` | 视觉模型超时秒数，默认 `60` |
| `OPENAI_VISION_MAX_RETRIES` | 视觉模型重试次数，默认 `2` |
| `OPENAI_VISION_ENABLE_THINKING` | 视觉模型是否开启思考过程，默认 `true` |
| `OPENAI_MULTIMODAL_API_KEY` | 多模态模型 API Key；可留空，留空时读取同名系统环境变量 |
| `OPENAI_MULTIMODAL_BASE_URL` | 多模态模型接口地址 |
| `OPENAI_MULTIMODAL_MODEL` | 多模态模型名 |
| `OPENAI_MULTIMODAL_TEMPERATURE` | 多模态模型温度，默认 `0.7` |
| `OPENAI_MULTIMODAL_TIMEOUT` | 多模态模型超时秒数，默认 `60` |
| `OPENAI_MULTIMODAL_MAX_RETRIES` | 多模态模型重试次数，默认 `2` |
| `OPENAI_MULTIMODAL_ENABLE_THINKING` | 多模态模型是否开启思考过程，默认 `true` |
| `SQLITE_PATH` | 必填，SQLite 文件路径，相对路径以 `backend/` 为基准 |
| `WORKSPACE_DIR` | 必填，项目工作区根目录，相对路径以 `backend/` 为基准 |
| `CORS_ORIGINS` | 必填，允许的浏览器来源，逗号分隔 |
