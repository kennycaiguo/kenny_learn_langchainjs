import { createAgent, initChatModel, modelFallbackMiddleware } from "langchain";
import {ChatOpenAI} from "@langchain/openai";

// 1. 定义主模型（支持传实例，也支持直接传 "openai:gpt-5.4-mini" 字符串）
const primaryModel = new ChatOpenAI({
    model:"any",
    apiKey:"none",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
});

// 2. 配置模型降级中间件（按顺序依次传入备用模型）
const fallback = modelFallbackMiddleware(
    new ChatOpenAI({
        model:"lfm3:1.7b",
        apiKey:"none",
        configuration:{
            baseURL:process.env.OLLAMA_HOST_OPENAI
        }
    }),
    new ChatOpenAI({
        model:"qwen3-vl:4b",
        apiKey:"none",
        configuration:{
            baseURL:process.env.OLLAMA_HOST_OPENAI
        }
    })
);

// 3. 初始化 Agent
const agent = createAgent({
    model: primaryModel,
    tools: [],
    middleware: [fallback],
});

let res = await agent.invoke({"messages":{"role":"user","content":"请介绍一下你自己"}})

// js中获取数组最后一个元素的方法arr[arr.length-1]
let last = res["messages"][res["messages"].length-1]
console.log(last.content)



