//注意：在 LangChain.js 中Python 版中的 LLMToolEmulator 类被称为 toolEmulatorMiddleware（以函数工厂形式导出）。
import {createAgent, HumanMessage, toolEmulatorMiddleware} from "langchain";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";

// 初始化 model_in 和 model_out
let modelIn = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{baseURL:process.env.OLLAMA_HOST_OPENAI}
})

let modelOut = new ChatOpenAI({
    model:"qwen3-vl:4b",
    apiKey:"ollama",
    configuration:{baseURL:process.env.OLLAMA_HOST_OPENAI}
})

const getWeather = tool(
    async ({city}) =>{
        return `${city}天气晴朗，万里无云`
    },{
        name:"get_weather",
        description:"查询指定城市的天气情况",
        schema:z.object({
            city:z.string().describe("需要查询天气的城市")
        })
    }
)

let agent = createAgent({
    model:modelOut,
    tools:[getWeather],
    middleware:[
        toolEmulatorMiddleware(
            {
                model:modelIn
            }
        )
    ]
})

let res = await agent.invoke({"messages":[new HumanMessage("今天北京天气如何")]})

for(let msg of res["messages"]){
    if(msg){
        console.log(msg.content)
    }
    console.log("============================")
}