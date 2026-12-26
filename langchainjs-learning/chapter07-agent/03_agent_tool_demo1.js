
//在langchainjs中，工具需要使用tool包装函数来生成，否则没有效果
import { HumanMessage, ToolMessage } from "@langchain/core/messages";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";
import {createAgent} from "langchain";

// 1. 定义天气工具
const getWeather = tool(
    async ({ city }) => {
        return `${city}天气晴朗`;
    },
    {
        name: "get_weather",
        description: "获取天气的工具",
        schema: z.object({
            city: z.string().describe("城市名称"),
        }),
    }
);

//  model 已经初始化
let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})


let agent = createAgent({
    model:model,
    tools:[getWeather]
})

// 3. 初始化消息列表
const messages = [
    new HumanMessage("今天北京天气如何"),
];

let resp =await agent.invoke({messages:messages})

console.log(resp)