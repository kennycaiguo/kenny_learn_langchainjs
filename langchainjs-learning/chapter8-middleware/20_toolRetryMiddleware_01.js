//带抖动，jitter设置为true
import fs from "node:fs";
import { createAgent, toolRetryMiddleware, tool } from "langchain";
import { HumanMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
import { z } from "zod";

// 初始化模型（可替换为你实际使用的模型）
const model = new ChatOpenAI({
    model: "lfm3:1.7b",
    apiKey:"none",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
});

// 自定义 TimeoutError，确保在所有 Node.js 环境下均可被 instanceof 捕获
class TimeoutError extends Error {
    constructor(message) {
        super(message);
        this.name = "TimeoutError";
    }
}

// 将每次工具调用的时间戳和间隔写入本地文件
function writeTimes(s) {
    fs.appendFileSync("call_times_with_jitter.txt", s + "\n", "utf-8");
}

let count = 1;
let startTime = null;

// 1. 定义工具
const getWeather = tool(
    async ({ city }) => {
        const currentTime = new Date();
        let interval = 0;

        if (startTime !== null) {
            // 计算当前调用与上一次调用之间的时间差（秒）
            interval = (currentTime.getTime() - startTime.getTime()) / 1000;
        }
        startTime = currentTime;

        const resStr = `第 ${count} 次调用，当前时间： ${currentTime.toISOString()}, 和上次调用间隔 ${interval} 秒`;
        count += 1;

        // 记录日志
        writeTimes(resStr);

        // 故意抛出 TimeoutError，以此触发中间件的重试机制
        throw new TimeoutError("Not Implemented");
    },
    {
        name: "get_weather",
        description: "查询指定城市天气",
        schema: z.object({
            city: z.string().describe("城市名称"),
        }),
    }
);

// 2. 创建 Agent 并挂载工具重试中间件
const agent = createAgent({
    model,
    tools: [getWeather],
    middleware: [
        toolRetryMiddleware({
            maxRetries: 6, // 最大重试次数（1 次初始调用 + 6 次重试 = 最多 7 次）
            backoffFactor: 2.0, // 指数退避因子
            initialDelayMs: 1000, // 第一次重试前的初始等待时间（注意：JS 中单位为毫秒，即 1000ms = 1s）
            maxDelayMs: 10000, // 最大等待延迟上限（JS 中单位为毫秒，即 10000ms = 10s）
            jitter: true, // 开启随机抖动
            retryOn: [TimeoutError], // 仅针对指定的错误类触发重试（也可传入判断函数）
            onFailure: "continue", // 达到最大重试次数仍失败时，将错误信息包装为 ToolMessage 返还给大模型继续决策
        }),
    ],
});

// 3. 调用 Agent 并打印结果
const response = await agent.invoke({
    messages: [new HumanMessage("今天北京天气如何？")],
});

// 1. 你的提问 -> 2. AI 决定调用工具 -> 3. 重试失败后的错误反馈 -> 4. AI 最终给出的兜底回复
for (const msg of response.messages) {
    console.log(`[${msg.type}]:`, msg.content || msg.tool_calls);
}
