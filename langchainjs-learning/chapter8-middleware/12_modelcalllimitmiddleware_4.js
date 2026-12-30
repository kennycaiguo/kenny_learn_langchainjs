// 单次调用限制-抛异常

import dotenv from "dotenv";
import { ChatDeepSeek } from "@langchain/deepseek";
import {createAgent, modelCallLimitMiddleware, toolCallLimitMiddleware, toolStrategy} from "langchain";
import { MemorySaver } from "@langchain/langgraph";
import { HumanMessage } from "@langchain/core/messages";
import { z } from "zod";



// ==========================================
// 2. 初始化 DeepSeek 模型
// ==========================================
const model = new ChatDeepSeek({
    model: "any",
    apiKey: process.env.DEEPSEEK_API_KEY || "<KEY>",
    configuration: {
        baseURL: "http://localhost:8889",
    },
});

// ==========================================
// 3. 定义结构化输出 Schema
// ==========================================

// 联系方式
const ContactInfo = z.object({
    name: z.string().describe("用户姓名"),
    email: z.string().describe("用户邮箱地址"),
    phone: z.string().describe("用户的手机号"),
});

// 事件信息
const EventInfo = z.object({
    event_name: z.string().describe("事件名称"),
    date: z.string().describe("事件发生日期"),
});

// ==========================================
// 4. 创建 MemorySaver
// ==========================================
const checkpointer = new MemorySaver();

// ==========================================
// 5. 初始化 Agent
// ==========================================
const agent = createAgent({
    model,
    checkpointer,
    tools: [],
    middleware: [
        modelCallLimitMiddleware({
            // threadLimit: 2, // 每个线程最多2次工具调用
            runLimit: 3,       // 每次运行最多2次工具调用
            exitBehavior: "error",
        }),
    ],

    // 支持两种结构化输出类型
    responseFormat: [
        toolStrategy(ContactInfo),
        toolStrategy(EventInfo),
    ],
});

// ==========================================
// 6. 定义消息打印函数
// ==========================================
function prettyIterateMsg(messages) {
    for (const msg of messages) {
        console.log("\n========== 消息 ==========");
        console.log("消息类型:", msg.constructor.name);
        console.log("消息内容:", msg.content);

        // 打印工具调用信息
        if (msg.tool_calls?.length > 0) {
            console.log("工具调用:", msg.tool_calls);
        }
    }
}

// ==========================================
// 7. 配置会话 ID
// ==========================================
const config = {
    configurable: {
        thread_id: "1",
    },
};

// ==========================================
// 8. 调用 Agent
// ==========================================
const response = await agent.invoke(
    {
        messages: [
            new HumanMessage("你好"),
        ],
    },
    config
);

// ==========================================
// 9. 打印消息
// ==========================================
prettyIterateMsg(response.messages);

// ==========================================
// 10. 打印结构化输出
// ==========================================
console.log("\n========== 结构化输出 ==========");

console.log(
    JSON.stringify(response.structuredResponse, null, 2)
);
