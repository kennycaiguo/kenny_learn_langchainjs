import { initChatModel } from "langchain/chat_models/universal";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";

//注意，在langchainjs中结构化输出需要使用z.object()来创建schema，一下小模型比如lmf3:1.7b和bzwear/gemma-prism:v2-q4
//不支持或者做的非常不好，千问大模型和gemma是ok的
const model = await initChatModel(
    "gemma4:12b", {
        modelProvider: "ollama",
        apiKey: "ollama",
        baseUrl:process.env.OLLAMA_HOST //注意，initChatModel使用的是没有/v1的网址，只有ChatOpenAI使用/v1的网址
    });

// let model = new ChatOpenAI({
//     // model:"lfm3:1.7b", //做结构化输出不好
//     model:"qwen3.5:9b",
//     apiKey:"ollama",
//     configuration:{
//         baseURL:"http://localhost:11434/v1"
//     }
//
// })

// 使用 Zod 定义 Person 数据模型
// 相当于 Python 中的 Pydantic BaseModel
const MovieModel = z.object({
    title: z.string().describe("电影标题"),
    year: z.number().int().describe("电影上映年份"),
    director: z.string().describe("导演"),
    rating:z.float32().describe("电影评分，满分十分")
});

// 创建结构化输出的 LLM
const structuredLlm = model.withStructuredOutput(MovieModel);

// 调用
const result = await structuredLlm.invoke(
    "给出盗梦空间的信息"
);

console.log(result)
