//这种方式比较麻烦，不太推荐，可以使用z.object({}),无论python中使用pydantic，TypedDict或者dataclass注解，在js中只需要使用使用z.object({})
//如果不使用z.object({})，就只能够使用json schema，这个更加复杂，又容易出错误
import { ChatOpenAI } from "@langchain/openai";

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
    additionalProperties: false,
};


// 设置模型结构化输出
const structuredLlm = model.withStructuredOutput(jsonSchema,{
    method: "jsonSchema",
    strict: true,
    name: "Movie",
});

// 调用模型并获取结构化输出
const response = await structuredLlm.invoke(
    "给出盗梦空间的信息"
);

// 输出结果
console.log(response);
console.log(typeof response);
