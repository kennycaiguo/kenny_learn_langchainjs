
import { ChatOpenAI } from "@langchain/openai";
import {createAgent, providerStrategy, toolStrategy} from "langchain";
import { z } from "zod";
import dotenv from "dotenv";


// 1. 模型初始化
const model = new ChatOpenAI({
    model: "lfm3:1.7b",
    apiKey: "ollama",
    configuration: {
        baseURL: process.env.OLLAMA_HOST_OPENAI,
    },
});

// 2. 使用 Zod 定义结构化数据
const ContactInfo = z.object({
    name: z.string().describe("用户姓名"),
    email: z.string().describe("用户邮箱地址"),
    phone: z.string().describe("用户的手机号"),
});

// 3. Agent 初始化
const agent = createAgent({
    model:model,
    tools: [],
    responseFormat: toolStrategy(ContactInfo,{
        toolMessageContent:"已成功抽取信息"
    }),
});

// 4. 调用 Agent
const response = await agent.invoke({
    messages: [
        {
            role: "user",
            content: `联系人信息: John Doe,john@atguigu.com, (010) 56253825`,
        },
    ],
});

// 5. 输出消息
for (const msg of response.messages) {
    console.log("消息类型:", msg.getType());
    console.log("消息内容:", msg.content);
}

// 6. 获取结构化输出
console.log("\n结构化信息:");
console.log(response.structuredResponse);
