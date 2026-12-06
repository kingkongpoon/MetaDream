# MetaDream

MetaDream 是一个「把想法变成可销售产品」的 AI 创作平台：用户用自然语言描述需求，AI 通过多轮对话理解意图，并在项目工作区中直接生成可运行的网页，同时提供实时预览、文件浏览、项目管理和站点性能分析。

仓库由两个独立子项目组成：

| 目录 | 技术栈 | 职责 |
| --- | --- | --- |
| `frontend/` | Vue 3 + TypeScript + Vite | 官网营销页、工作台、项目对话页、站点分析页 |
| `backend/` | Python 3.13 + FastAPI + LangChain | 对话 Agent、项目/消息持久化、预览服务、遥测数据聚合 |

## 功能概览

- **官网首页**：中文营销页面，包含 Hero、案例、定价、FAQ 等区块，资源全部本地化。
- **工作台**：项目列表、资源库、定时任务模板、全局搜索与项目数量徽标。
- **项目对话**：流式展示思考过程与正文，支持图片输入、断线续传和可点击选项。
- **页面预览**：iframe 沙箱预览生成结果，支持桌面/移动端切换、源码与资源浏览。
- **项目管理**：创建、重命名、克隆、删除、复制链接、新窗口打开。
- **站点分析**：接入 OpenTelemetry 遥测数据，展示请求量、延迟分位、状态码、接口明细、调用链瀑布图、指标直方图与日志。

## 目录结构

```text
MetaDream/
├── frontend/                 # Vue 3 前端
│   ├── src/
│   │   ├── api/              # 后端接口封装
│   │   ├── components/       # 官网、工作台、对话、站点分析组件
│   │   ├── composables/      # 组合式状态与工具
│   │   ├── layouts/          # 工作台布局
│   │   ├── router/           # 页面路由
│   │   └── views/            # 官网、工作台、对话、分析页面
│   └── public/assets/        # 本地化静态资源
├── backend/                  # FastAPI 后端
│   ├── app/
│   │   ├── chat/             # 对话与流式生成
│   │   ├── projects/         # 项目、文件、预览
│   │   └── analytics/        # OpenTelemetry 遥测聚合
│   ├── otel/data/            # OpenTelemetry 导出的 traces / metrics / logs
│   └── workspace/            # 各项目生成的工作区（gitignore）
└── docs/产品功能文档.md       # 产品功能与验收说明
```

## 前端

```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

- 开发地址：`http://127.0.0.1:5173`
- 构建校验：`npm run build`（包含 `vue-tsc` 类型检查）
- 主要路由：
  - `/` — 官网首页
  - `/dashboard` — 工作台首页
  - `/resources`、`/projects`、`/tasks` — 资源、项目、定时任务
  - `/analytics/overview`、`/analytics/endpoints`、`/analytics/traces` — 站点分析（调用链）
  - `/analytics/metrics`、`/analytics/logs` — 站点分析（指标 / 日志）
  - `/chat/:project_id` — 项目对话与页面预览

开发服务器会把 `/api`、`/health` 代理到 `http://127.0.0.1:8000`。

## 后端

```bash
cd backend
uv sync
uv run uvicorn main:app --reload --port 8000
```

- 配置来自 `backend/.env`，首次使用请从 `.env.example` 复制并填写。
- 接口文档：`http://127.0.0.1:8000/docs`
- 健康检查：`GET /health`

### 主要接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/health` | 健康检查 |
| `POST` | `/api/chat` | 同步对话 |
| `POST` | `/api/chat/stream` | 启动生成任务并流式返回（NDJSON） |
| `GET` | `/api/chat/stream/{project_id}` | 断线后重新订阅生成流 |
| `GET` | `/api/projects` | 项目列表 |
| `POST` | `/api/projects?name=` | 创建项目 |
| `GET` | `/api/projects/{project_id}` | 项目详情与消息记录 |
| `PATCH` | `/api/projects/{project_id}` | 重命名项目 |
| `POST` | `/api/projects/{project_id}/clone` | 克隆项目 |
| `DELETE` | `/api/projects/{project_id}` | 删除项目与工作区 |
| `GET/HEAD` | `/api/projects/{project_id}/preview/{path}` | 预览项目文件 |
| `GET` | `/api/analytics/site` | 聚合调用链（traces.json） |
| `GET` | `/api/analytics/metrics` | 聚合指标（metrics.json） |
| `GET` | `/api/analytics/logs` | 读取日志（logs.json） |

### 站点分析数据

后端分别读取 `backend/otel/data/` 下的 `traces.json`、`metrics.json`、`logs.json`（OpenTelemetry 导出的 OTLP JSON，支持 NDJSON 多批次），实时聚合成前端所需的调用链、指标与日志数据。更新文件后，在工作台点击「刷新」即可重新读取；文件不存在返回 `404`，格式错误返回 `422`。

后端为每个 API 请求输出访问日志（客户端、方法、路径、状态码、耗时），由 `backend/app/access_log.py` 中间件统一记录。

详细接口、指标口径与开发说明见 [backend/README.md](backend/README.md)，完整产品功能见 [docs/产品功能文档.md](docs/产品功能文档.md)。