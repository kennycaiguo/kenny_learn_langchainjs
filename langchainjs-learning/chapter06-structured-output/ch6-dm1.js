import { initChatModel } from "langchain/chat_models/universal";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";

//注意，在langchainjs中结构化输出需要使用z.object()来创建schema，一下小模型比如lmf3:1.7b和bzwear/gemma-prism:v2-q4
//不支持或者做的非常不好，千问大模型和gemma是ok的
const model = await initChatModel(
    "gemma4:12b", {
        modelProvider: "ollama",
        apiKey: "ollama",

        configuration: {
            baseURL: "http://localhost:11434/v1"
        }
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
const Person = z.object({
    name: z.string().describe("姓名"),
    age: z.number().int().describe("年龄"),
    occupation: z.string().describe("职业"),
});

// 创建结构化输出的 LLM
const structuredLlm = model.withStructuredOutput(Person);

// 调用
const result = await structuredLlm.invoke(
    "张三是一名 30 岁的软件工程师"
);

// result 是一个 JavaScript 对象
console.log(result.name);       // 张三
console.log(result.age);        // 30
console.log(result.occupation); // 软件工程师
