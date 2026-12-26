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
let getWeather1 = tool(
    async ({city}) =>{
        return `${city}有大到暴雨，风力5级`
    },
    {
        name:"get_weather1",
        description:"获取指定城市的当天天气",
        schema:{
            city:z.string().describe("需要查询天气的城市")
        }
    }
)
let getWeather2 = tool(
    async ({city}) =>{
        return `${city}风和日丽，适合旅游`
    },
    {
        name:"get_weather2",
        description:"获取指定城市的当天天气",
        schema:{
            city:z.string().describe("需要查询天气的城市")
        }
    }
)

let t_model = model.bindTools([getWeather1,getWeather2],{
    tool_choice:"get_weather2" //本地大模型没有作用，只有auto是有用的。还是会使用getWeather1
})

let messages = [
    new HumanMessage("今天北京天气如何？")
]

let resp = await t_model.invoke(messages)
console.log(resp)