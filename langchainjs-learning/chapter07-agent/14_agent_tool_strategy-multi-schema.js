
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
        baseURL: process.env.OLLAMA_HOST_OPENAI,
    },
});

// 2. 使用 Zod 定义结构化数据
const ContactInfo = z.object({
    name: z.string().describe("用户姓名"),
    email: z.string().describe("用户邮箱地址"),
    phone: z.string().describe("用户的手机号"),
});

//schema2
let EventInfo=z.object({
    eventName:z.string().describe("事件名称"),
    date:z.string().describe("事件发生日期")
})

// 5. 创建智能体
const agent = createAgent({
    model,
    responseFormat: toolStrategy([ContactInfo,EventInfo]), //可以传递多个schema，但是一次调用只会匹配其中一个
});

// 6. 执行分析
const result = await agent.invoke({
    messages: [
        { role: "user", content: `从这段话中抽取结构化信息：小明的邮箱地址为：shkstart@atguigu.com，手机号：12345678912` },
    ],
});

// 7. 处理结果
if (result.structuredResponse) {
    const analysis = result.structuredResponse;

    console.log("结果：");
    console.log(analysis);

}
console.log("=============================================")
let result2 = await agent.invoke({
    messages: [
        { role: "user", content: "从这段话中抽取结构化信息：2026年高考报名人数突破1200万" },
    ],
});

if (result.structuredResponse) {
    let analysis = result2.structuredResponse;

    console.log("结果：");
    console.log(analysis);

}
