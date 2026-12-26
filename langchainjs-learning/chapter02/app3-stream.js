import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "langchain";

let llm = new  ChatOpenAI(
    {
        model:"lfm3:1.7b",
        apiKey:"ollama",
        configuration:{
            baseURL: process.env.OLLAMA_HOST_OPENAI
        }
    }
)

//方式3,消息对象列表
let stream = await llm.stream(
    [
        new SystemMessage("你是一位友好的ai助手"),
        new HumanMessage("请告诉我法国最长河流是什么?")
    ]
)

for await (let chunk of stream){
    process.stdout.write(chunk.content); //流式输出的时候这个比console.log()好用
}