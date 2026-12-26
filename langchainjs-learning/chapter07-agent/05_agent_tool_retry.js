
//在langchainjs中，工具需要使用tool包装函数来生成，否则没有效果
import { HumanMessage, ToolMessage } from "@langchain/core/messages";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";
import {createAgent, SystemMessage} from "langchain";

let flag = 0
// 1. 定义天气工具
const getWeather = tool(
    async ({ city }) => {
        flag +=1
        if(flag<3){
            return "TEMP_UNAVAILABLE: 天气服务暂时不可用，请稍后重试"
        }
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
    new  SystemMessage(`
    你是一个天气助手。
    当工具返回以 'TEMP_UNAVAILABLE:' 开头的结果时，
    说明是临时故障，不要立即放弃；
    你应再次调用同一个工具，最多重试 3 次。
    如果 3 次后仍失败，再向用户说明服务暂时不可用。`
    ),
    new HumanMessage("今天北京天气如何"),
];

let resp =await agent.invoke({messages:messages})

console.log(resp)