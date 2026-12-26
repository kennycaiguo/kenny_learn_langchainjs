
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
        baseURL:process.env.OLLAMA_HOST_OPENAI,
    },
});

// 使用 Zod 定义结构化输出 Schema
let jsonSchema = {
    title: "ContactInfo",
    description: "用户的联系方式",
    type: "object",
    properties: {
        name: {
            description: "用户姓名",
            type: "string"
        },
        email: {
            description: "用户邮箱地址",
            type: "string"
        },
        phone: {
            description: "用户的手机号",
            type: "string"
        }
    },
    required: [
        "name",
        "email",
        "phone"
    ]
}


// 5. 创建智能体
const agent = createAgent({
    model:model,
    responseFormat: toolStrategy(jsonSchema),
});

// 6. 执行分析
const result = await agent.invoke({
    messages: [
        {
            role: "user",
            content: `从这段话中抽取结构化信息：小明的邮箱地址为：songhk@atguigu.com，手机号：12345678912`,
        },
    ],
});

// 7. 处理结果
for(var msg of result.messages){
    console.log(msg)
}
