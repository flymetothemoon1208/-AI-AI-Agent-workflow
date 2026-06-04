const nodeDetails = {
  trigger: {
    title: "Schedule Trigger",
    summary: "通过定时触发器启动每日 AI 新闻采集流程，将人工浏览和复制整理转为自动化执行。",
    role: "入口层",
    metric: "定时执行",
    bullets: ["支持每日定时拉取新闻源。", "作为新闻流、Agent 流和推送流的统一起点。", "减少手动触发，提高流程稳定性。"],
  },
  sources: {
    title: "多源新闻采集",
    summary: "通过 RSS Feed、HTTP Request 和 XML 解析接入多个 AI 新闻来源，扩大信息覆盖面。",
    role: "采集层",
    metric: "多源接入",
    bullets: ["覆盖 36Kr、新智元、腾讯科技、量子位等来源。", "对 RSSHub 403 等问题保留替代抓取策略。", "支持后续扩展更多行业信息源。"],
  },
  cleaning: {
    title: "数据清洗",
    summary: "将不同来源的数据统一为标准字段，解决 HTML 标签、换行符、特殊字符和字段命名不一致的问题。",
    role: "数据层",
    metric: "字段标准化",
    bullets: ["统一标题、日期、内容、链接、媒体、创建时间。", "使用 JavaScript 清洗 HTML 和控制字符。", "为模型摘要和飞书入库提供稳定输入。"],
  },
  filter: {
    title: "当天新闻过滤",
    summary: "使用创建时间和日期字段筛选每日新增新闻，避免历史内容重复进入摘要和推送流程。",
    role: "过滤层",
    metric: "去重与筛选",
    bullets: ["按中国时区提取年月日。", "过滤非当天数据，降低模型调用成本。", "减少重复写入飞书表格的风险。"],
  },
  time: {
    title: "时间策略",
    summary: "用纯 JavaScript 表达式处理中国时区时间，生成当天日期和未来 7 天日程查询窗口。",
    role: "控制层",
    metric: "UTC+8",
    bullets: ["生成秒级 start_time 与 end_time。", "避免依赖外部日期库。", "兼容新闻过滤和飞书日历查询。"],
  },
  agent: {
    title: "AI Agent",
    summary: "把新闻内容、上下文和工具调用组织为可控 Prompt，让 Agent 负责摘要、查询和外部系统联动。",
    role: "智能层",
    metric: "Prompt 编排",
    bullets: ["支持 Schedule Trigger 与 Chat Trigger 双入口。", "将新闻标题、正文、链接组合为结构化 Prompt。", "通过工具节点访问飞书表格和日历。"],
  },
  push: {
    title: "飞书机器人推送",
    summary: "通过 HTTP Request 调用飞书机器人 Webhook，把 AI 摘要包装成 interactive card 推送到飞书会话。",
    role: "输出层",
    metric: "卡片消息",
    bullets: ["使用 JSON.stringify 处理模型输出中的换行和引号。", "将 AI 摘要以 Markdown 卡片呈现。", "形成从采集到触达的最终闭环。"],
  },
  models: {
    title: "LLM 模型层",
    summary: "接入 DeepSeek、阿里云通义千问和本地 Ollama，按成本、速度、稳定性和隐私需求切换。",
    role: "模型层",
    metric: "多模型",
    bullets: ["DeepSeek 用于中文摘要和推理任务。", "Qwen 用于阿里云工作区模型能力。", "Ollama 预留本地模型方案，通常不需要 API Key。"],
  },
  bitable: {
    title: "飞书多维表格",
    summary: "将清洗后的新闻和 AI 摘要写入飞书多维表格，形成可查询、可复盘的数据资产。",
    role: "工具层",
    metric: "自动入库",
    bullets: ["处理标题、日期、内容、链接、媒体、创建时间字段映射。", "支持富文本链接和日期字段格式。", "沉淀每日 AI 新闻资料库。"],
  },
  calendar: {
    title: "飞书日历工具",
    summary: "通过 calendar_id、start_time、end_time 查询当天到未来 7 天日程，让 Agent 具备日程感知能力。",
    role: "工具层",
    metric: "7 天窗口",
    bullets: ["使用秒级时间戳请求日历 API。", "处理 user OAuth scope 和日历读取权限。", "可扩展为会议提醒和日程摘要。"],
  },
};

const viewMap = {
  news: ["trigger", "sources", "cleaning", "filter", "agent", "models", "push"],
  agent: ["agent", "models", "bitable", "calendar", "push"],
  ops: ["cleaning", "time", "filter", "models", "bitable", "calendar"],
};

const nodes = [...document.querySelectorAll(".node")];
const detailTitle = document.querySelector("#detailTitle");
const detailSummary = document.querySelector("#detailSummary");
const detailRole = document.querySelector("#detailRole");
const detailMetric = document.querySelector("#detailMetric");
const detailList = document.querySelector("#detailList");
const flowCanvas = document.querySelector(".flow-canvas");

function setDetail(id) {
  const detail = nodeDetails[id];
  if (!detail) return;

  nodes.forEach((node) => {
    node.classList.toggle("selected", node.dataset.node === id);
  });

  detailTitle.textContent = detail.title;
  detailSummary.textContent = detail.summary;
  detailRole.textContent = detail.role;
  detailMetric.textContent = detail.metric;
  detailList.innerHTML = detail.bullets.map((item) => `<li>${item}</li>`).join("");
}

function setView(view) {
  const highlighted = new Set(viewMap[view] || []);
  flowCanvas.dataset.currentView = view;
  nodes.forEach((node) => {
    const inView = highlighted.has(node.dataset.node);
    node.style.opacity = inView ? "1" : "0.46";
  });
}

nodes.forEach((node) => {
  node.addEventListener("click", () => setDetail(node.dataset.node));
});

document.querySelectorAll(".mode-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".mode-button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    setView(button.dataset.view);
  });
});

setView("news");
