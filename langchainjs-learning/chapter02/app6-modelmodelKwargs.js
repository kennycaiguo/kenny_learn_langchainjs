//在 LangChain.js 中，Python 里的 model_kwargs 对应的属性名称是驼峰命名的 modelKwargs。
// 它用于向底层模型 API 传递未在当前 LangChain 模型类中显式定义的额外参数。
import {ChatOpenAI} from "@langchain/openai";

let llm = new ChatOpenAI({
    model:"lfm3:1.7b",
    // model:"bzwear/gemma-prism:v2-q4",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    },
    modelKwargs: {
        // 直接传入符合 OpenAI API 规范的 tools 数组
        tools: [
            {
                type: "function",
                function: {
                    name: "get_weather",
                    description: "获取指定城市的当前天气",
                    parameters: {
                        type: "object",
                        properties: {
                            location: {
                                type: "string",
                                description: "城市名称，例如：北京、上海",
                            },
                        },
                        required: ["location"],
                    },
                },
            },
        ],
        // 可选：强制模型调用工具或自动选择 ("auto" | "none" | "required" | { type: "function", function: { name: "..." } })
        tool_choice: "auto",
    },
})

// 向模型发送单条数据
let response = await llm.invoke("你好，今天北京的天气如何")
console.log(response)



