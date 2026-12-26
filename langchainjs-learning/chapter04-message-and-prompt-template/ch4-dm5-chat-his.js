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

let conversation = []
// first
conversation.push({role:"human",content:"我叫小明"})
let resp1 = await llm.invoke(conversation)
//second  关键：保存 AI 回复
conversation.push({role:"assistant",content:resp1.content})
// 添加追问
conversation.push({role:"user",content:"我是谁？"})
let resp2 = await llm.invoke(conversation)

console.log(resp2)
