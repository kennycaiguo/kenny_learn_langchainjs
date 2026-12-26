
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";

// 定义输出结构
const SentimentAnalysis = z.object({
    sentiment: z.string().describe("情感倾向：positive/negative/neutral"),
    confidence: z.number().min(0).max(1).describe("置信度，0-1之间"),
    keywords: z.array(z.string()).describe("关键词列表"),
});

let model = new ChatOpenAI({
    // model:"lfm3:1.7b", //做结构化输出不好
    model:"qwen3.5:9b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

// 使用 withStructuredOutput 创建结构化模型
const structuredModel = model.withStructuredOutput(
    SentimentAnalysis
);

// 调用
const text = "这个课程内容很实用，学到了很多知识，强烈推荐！";

const result = await structuredModel.invoke(
    `分析以下文本的情感：\n${text}`
);

// 输出结果
console.log("类型:", typeof result);
console.log("情感:", result.sentiment);
console.log("置信度:", result.confidence);
console.log("关键词:", result.keywords);
