import "dotenv/config"
import {ChatOpenAI} from "@langchain/openai";
import {HumanMessage, SystemMessage} from "langchain";

//测试用户消息里面的name字段
const llm = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

let messages = [
   new SystemMessage("你是小智,是一名助人为乐的ai助手"),
   new HumanMessage("请介绍一下你自己"),

]

let resp = await llm.invoke(messages)
console.log(resp)