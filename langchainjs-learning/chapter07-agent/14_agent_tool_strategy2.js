
import { ChatOpenAI } from "@langchain/openai";
import {createAgent, providerStrategy, toolStrategy} from "langchain";
import { z } from "zod";
import dotenv from "dotenv";
import {tool} from "@langchain/core/tools";


// 1. 模型初始化
const model = new ChatOpenAI({
    model: "lfm3:1.7b",
    apiKey: "ollama",
    configuration: {
        baseURL: "http://localhost:11434/v1",
    },
});

// 2. 定义工具：搜索客户数据库
const searchCustomerDatabase = tool(
    async ({ query }) => {
        // 模拟数据库查询结果
        if (query.includes("张三")) {
            return "客户记录：张三，VIP客户，最近购买日期：2026-01-15，累计消费：$15,000";
        } else if (query.includes("李四")) {
            return "客户记录：李四，普通客户，最近购买日期：2025-12-20，累计消费：$3,200";
        } else {
            return `关于客户${query}，无记录`;
        }
    },
    {
        name: "search_customer_database",
        description: "在客户数据库中搜索信息，获取客户姓名、等级、最近购买日期和累计消费",
        schema: z.object({
            query: z.string().describe('客户查询字符串，例如 "张三" 或 "李四"'),
        }),
    }
);

// 3. 定义工具：发送感谢邮件
const sendEmail = tool(
    async ({ customer }) => {
        return `已向 ${customer} 发送感谢邮件`;
    },
    {
        name: "send_email",
        description: "向指定客户发送感谢邮件",
        schema: z.object({
            customer: z.string().describe('客户名称，例如 "张三" 或 "李四"'),
        }),
    }
);

// 4. 使用 json Schema
const customer_analysis_json_schema = {
    "title": "CustomerAnalysis",
    "type": "object",
    "description": "客户分析报告",
    "properties": {
        "customer_name": {
            "type": "string",
            "default": "",
            "description": "客户姓名"
        },
        "customer_tier": {
            "type": "string",
            "enum": ["潜在客户", "普通客户", "VIP客户", "流失风险"],
            "default": "潜在客户",
            "description": "客户等级"
        },
        "recent_activity": {
            "type": "string",
            "default": "",
            "description": "最近活动"
        },
        "spending_level": {
            "type": "string",
            "enum": ["低", "中", "高"],
            "default": "低",
            "description": "消费水平"
        },
        "send_email": {
            "type": "boolean",
            "default": false,
            "description": "是否已发送感谢邮件"
        }
    },
//所有字段都是必须输出的
"required": ["customer_name", "customer_tier", "recent_activity",
    "spending_level"]
}

// 5. 创建智能体
const agent = createAgent({
    model,
    systemPrompt: `
请分析指定客户的情况：

1. 先调用 search_customer_database 工具搜索客户数据库，了解客户最新情况。
2. 如果是 VIP 客户，则调用 send_email 工具发送感谢邮件。
3. 根据搜索结果生成结构化分析报告。
4. 如果用户提问与客户记录无关，或者找不到客户信息，
   不要发送感谢邮件，返回默认的结构化结果。
5. 不允许编造客户信息。
6. 只有 send_email 工具成功执行后，send_email 才能设置为 true。
7. 根据客户累计消费评估消费水平：
   - 低：消费较低
   - 中：消费适中
   - 高：消费较高
`,
    tools: [
        searchCustomerDatabase,
        sendEmail,
    ],
    responseFormat: toolStrategy(customer_analysis_json_schema),
});

// 6. 执行分析
const result = await agent.invoke({
    messages: [
        // {
        //     role: "user",
        //     content: "请分析客户张三",
        // },
        // 也可以测试：
        // { role: "user", content: "请分析客户李四" },
        { role: "user", content: "请分析客户王五" },
        // { role: "user", content: "今天天气如何" },
    ],
});

// 7. 处理结果
if (result.structuredResponse) {
    const analysis = result.structuredResponse;

    console.log("\n客户分析报告：");
    console.log(analysis);

    console.log("\n客户姓名：", analysis.customer_name);
    console.log("客户等级：", analysis.customer_tier);
    console.log("最近活动：", analysis.recent_activity);
    console.log("消费水平：", analysis.spending_level);
    console.log("是否发送邮件：", analysis.send_email);
}
