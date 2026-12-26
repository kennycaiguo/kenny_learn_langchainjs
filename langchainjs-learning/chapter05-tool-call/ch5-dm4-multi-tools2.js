import {tool} from "@langchain/core/tools";
import {ChatOpenAI} from "@langchain/openai";
import {z} from "zod"
import {HumanMessage} from "langchain";

let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

const getWeather = tool(
    async ({city}) =>{
        return `${city}天气晴朗，万里无云`
    },
    {
        name:"get_weather",
        description:"查询指定城市的当天天气",
        schema:z.object({
            city:z.string().describe("需要查询天气的城市")
        })
    }
)

const getNews = tool(
    async ({}) =>{
        return  "近期，受全球储蓄芯片短缺等多重因素影响，多地回收商称废旧手机回收市场迎来“火热潮”，回收价格普遍上涨，旧手机成“香饽饽”。"
    },
    {
        name:"get_news",
        description:"获取当日新闻",
        schema:z.object({

        })
    }
)

let t_model = model.bindTools([getWeather,getNews])

let msgs = [
    new HumanMessage("今天杭州天气如何？今天新闻是什么？别瞎编")
]

let resp = await t_model.invoke(msgs)

console.log(resp)