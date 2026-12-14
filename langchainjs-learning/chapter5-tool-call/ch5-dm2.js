
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";

// 定义工具
const getWeather = tool(
    async ({ city }) => {
        // 你的实现
        return city + "晴天，温度 15°C";
    },
    {
        name: "get_weather",
        description: "获取指定城市的天气信息",
        schema: z.object({
            city: z.string().describe('城市名称，如"北京"、"上海"'),
        }),
    }
);

let llm = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:"http://localhost:11434/v1"
    }
})

let t_model = llm.bindTools([getWeather])

let resp = await t_model.invoke("北京天气如何？")
//模型本身不能调用工具，但是它可以判断是否需要调用工具
let result = "模型直接回答"
if(resp.tool_calls){
    result = "模型想调用工具"
}
console.log(result)
console.log(resp.tool_calls)


