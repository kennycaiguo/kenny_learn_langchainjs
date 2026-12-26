
import { ChatOpenAI } from "@langchain/openai";
import { z } from "zod";
import dotenv from "dotenv";

// 从 .env 文件中加载环境变量
dotenv.config({ override: true });

// 初始化模型
let model = new ChatOpenAI({
    // model:"lfm3:1.7b", //做结构化输出不好
    // model:"qwen3.5:9b", //这里千问的效果也不好
    model:"gemma4:12b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

// 定义电影信息的 Zod Schema
const MovieSchema = z.object({
    title: z.string().describe("电影的正式名称，例如《盗梦空间》"),
    year: z.number().int().describe("电影的公映年份，使用四位数字表示"),
    director: z.string().describe("电影导演的全名"),
    rating: z.number().describe("电影在10分制下的评分，可包含一位小数"),
});

// 设置模型结构化输出
const structuredLlm = model.withStructuredOutput(
    MovieSchema,
    {
        name: "Movie",
        strict: true,
        includeRaw:true
    }
);

// 调用模型并获取结构化输出
const response = await structuredLlm.invoke(
    "给我介绍下电影《星际穿越》"
);

// 输出结果
console.log(typeof response);
console.log(response);
console.log(JSON.stringify(response, null, 2));

/**
 * 如果不使用includeRaw，就只返回结构化后的输出，不是AIMessage，
 * 添加includeRaw选项后，输出包含了完整的输出响应，包含三个字段
 *
 * - **raw：**返回的原始**AIMessage**。
 *
 * - **parsed**：解析后的输出
 *
 * - **parsing_error：**解析错误，当前用的是**Pydantic**，校验，格式不符合schema会导致报错。其它三种方式不符合schema不会导致报错。
 */