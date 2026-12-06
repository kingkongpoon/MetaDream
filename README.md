# MetaDream


### 前端
MetaDream\frontend
npm install
npm run dev -- --host 0.0.0.0 --port 5173


### 后端
接口
- POST /api/chat：请求 {"messages":[{"role":"user","content":"你好"}]}，返回 {"reply":"..."}；客户端每轮传完整历史即可多轮对话。
- GET /health：健康检查。
- 已配置 CORS，默认允许 Vite 的 localhost:5173 / 127.0.0.1:5173。
启动方式（由你手动执行）
cd backend

创建虚拟环境
python3 -m venv .venv


xxxxx Demo
windows 11 
.\.venv\Scripts\Activate.ps1

linux
curl -LsSf https://astral.sh/uv/install.sh | sh
source ~/.bashrc
cd backend
source .venv/bin/activate

pip install uv

uv sync
uv run uvicorn main:app --reload --port 8000
文档：http://127.0.0.1:8000/docs
主要改动
- backend/main.py：FastAPI app，OpenAI 客户端改为懒加载，避免 import/启动时发起请求；上游异常返回 502。
- 凭据从源码移到 backend/.env（已确认被 .gitignore 忽略），并新增 .env.example；原来的 os.getenv("sk-...") 错误用法已修复。
- backend/pyproject.toml 显式声明 python-dotenv，已执行 uv lock。
- backend/README.md 补充接口说明与 curl 示例。
- AGENTS.md 同步更新了后端定位、启动命令，并注明不要自行启动服务。


已按“主 Agent 工具调用 + 三套独立配置 + 暂不接收图片 + 共用工作区工具”的方案完成改造。

结构与职责

- prompts.py ：三个角色各自的系统提示词 Middleware；主提示词中加入了委派规则。
- agent_runtime.py ：按角色构建/缓存子 agent、构建`ChatOpenAI` 、运行子 agent；`AgentNotConfiguredError` 也移到这里。
- agent_delegation.py ：新增主 agent 可调用的`ask_vision_agent` 、`ask_multimodal_agent` 两个工具。
- agent.py ：主 agent 现在同时挂载工作区工具和委派工具。
- config.py ：`ModelConfig` +`Settings.llm / vision / multimodal` ，三套配置完全独立。
配置方式 （ .env.example ）

主模型沿用原有`OPENAI_*` ；新增：

OPENAI_VISION_API_KEY=
OPENAI_VISION_BASE_URL=
OPENAI_VISION_MODEL=
OPENAI_VISION_TEMPERATURE=0.7
OPENAI_VISION_TIMEOUT=60
OPENAI_VISION_MAX_RETRIES=2
OPENAI_VISION_ENABLE_THINKING=true

OPENAI_MULTIMODAL_API_KEY=
OPENAI_MULTIMODAL_BASE_URL=
OPENAI_MULTIMODAL_MODEL=
OPENAI_MULTIMODAL_TEMPERATURE=0.7
OPENAI_MULTIMODAL_TIMEOUT=60
OPENAI_MULTIMODAL_MAX_RETRIES=2
OPENAI_MULTIMODAL_ENABLE_THINKING=true

视觉/多模态的`API_KEY` 、`BASE_URL` 、`MODEL` 任一留空就视为未启用，对应工具会返回“未配置”的提示，不影响主 agent 正常对话。三者在被调用时都会打印`[agent] role=... model=...` ，方便确认实际模型。

验证 ：已确认配置读取、委派工具注册、未配置时的友好降级、FastAPI 应用导入均正常。

注意：当前 .env 里是模板值（`OPENAI_API_KEY=your-api-key` 、`OPENAI_MODEL=qwen4-max` ），需要你补回真实 Key；填好视觉/多模态配置后重启后端才会生效。



vscode插件
SQLTools
SQLite
SQLTols SQLite
npm install sqlite3@5.1.7 && $(exit 0) 

https://free.aliyun.com/?spm=5176.42028462.J_cRUBKTZ4VS3tFv4FV4TQv.d_0_0_1.2e07154aj2FGEi&spm=&scm=20140722.M_ecs.P_141.ID_ecs-OR_rec-V_1-MO_3127-ST_16541-PA_se@1024672269&product=1351,1353,1914,1864,1832&crowd=personal