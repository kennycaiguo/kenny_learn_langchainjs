import { tool } from "@langchain/core/tools";
import { HumanMessage } from "@langchain/core/messages";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";
import {ToolMessage} from "langchain";

//实例化模型
let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

//定义工具
let getWeather = tool(
    async ({city}) =>{
        return `${city}有大到暴雨，风力5级`
    },
    {
        name:"get_weather",
        description:"获取指定城市的当天天气",
        schema:{
            city:z.string().describe("需要查询天气的城市")
        }
    }
)

let t_model = model.bindTools([getWeather],{
    tool_choice:"auto" //需要用的时候就会用，不需要的时候就不用
})

let messages = [
    new HumanMessage("今天北京天气如何？") //"tool_calls": [{"name": "get_weather","args": {"city": "北京"},"type": "tool_call","id": "call_ex66dsi0"}]
    // new HumanMessage("你好") //不需要调用工具："tool_calls": [],
]

let resp = await t_model.invoke(messages)
console.log(resp)