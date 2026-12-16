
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

// 定义电影信息 Schema
const MovieModel = z.object({
    title: z.string().describe("电影标题"),

    year: z.number().int().describe("电影上映年份"),

    director: z.string().describe("导演"),

    rating: z.number().describe("电影评分，满分十分"),
});

// 设置模型结构化输出
const modelWithStructure = model.withStructuredOutput(
    MovieModel
);

// 调用模型
const response = await modelWithStructure.invoke(
    "给出盗梦空间的信息"
);

// 输出结果
console.log(response);
console.log(typeof response);

//这个代码调用是会失败的。因为zod库是会进行类型验证的。这里又些字段的类型和schema中不一致，所以无法通过