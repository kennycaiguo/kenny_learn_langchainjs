
import { ChatOpenAI } from "@langchain/openai";
import { z } from "zod";

// 初始化 DeepSeek 模型
const model = new ChatOpenAI({
    model: "deepseek-v4-flash",
    apiKey: "<KEY>",
    configuration: {
        baseURL: "http://localhost:8889",
    },
});

// 定义 JSON Schema
const jsonSchema = {
    title: "Movie",
    description: "A movie with details",
    type: "object",
    properties: {
        title: {
            type: "string",
            description: "The title of the movie",
        },
        year: {
            type: "integer",
            description: "The year the movie was released",
        },
        director: {
            type: "string",
            description: "The director of the movie",
        },
        rating: {
            type: "number",
            description: "The movie's rating out of 10",
        },
    },
    required: ["title", "year", "director", "rating"],

};


// 设置模型结构化输出
const modelWithStructure = model.withStructuredOutput(
    jsonSchema,{
        method: "jsonSchema",
        // strict: true,
        // name: "Movie",
    }
);

// 调用模型
const response = await modelWithStructure.invoke(
    "给出盗梦空间的信息"
);

// 输出结果
console.log(response);
console.log(typeof response);

//js失败