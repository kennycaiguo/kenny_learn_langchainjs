//抛异常
import dotenv from "dotenv";
import { createAgent, modelRetryMiddleware } from "langchain";
import { HumanMessage } from "@langchain/core/messages";
import {ChatOpenAI} from "@langchain/openai";

// 加载环境变量（override: true 对应 Python 的 override=True）
dotenv.config({ override: true });

let model = new ChatOpenAI({
    model:"molmo3:4b",
    apiKey:"none",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

// 创建 Agent 并挂载模型重试中间件
const agent = createAgent({
    model:model, // 若使用自定义/封装的模型实例，可直接传入对应 ChatModel 对象
    middleware: [
        modelRetryMiddleware({
            maxRetries: 6,
            backoffFactor: 2.0,
            initialDelayMs: 1000, // JS 中时间单位为毫秒（1.0 秒 = 1000 毫秒）
            maxDelayMs: 10000,    // JS 中时间单位为毫秒（10.0 秒 = 10000 毫秒）
            onFailure: "continue",
            jitter: false,
        }),
    ],
});

// 调用 Agent 并打印返回消息
const response = await agent.invoke({
    messages: [new HumanMessage("你好")],
});

for (const msg of response.messages) {
    console.log(`[${msg.type}]:`, msg.content || msg.tool_calls);
}

//个人觉得这个中间件没有多大意思