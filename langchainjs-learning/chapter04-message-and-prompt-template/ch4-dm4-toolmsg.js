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

function getWeather(city){
    return city + "天气晴朗，万里无云。。。"
}


// 模拟模型绑定工具
let llmWithTool = llm.bindTools([getWeather])

const ai_message = {
    "role": "assistant",
    "content": "",
    "tool_calls": [{
        "name": "get_weather",
        "args": {"location": "北京"},
        "id": "call_00_nUD2NC9QRN5Cg1GaoIkBJQ4s"
    }]
}

const tool_message = {
    "role": "tool",
    "content": "今天北京天气晴朗，万里无云~",
    "tool_call_id": "call_00_nUD2NC9QRN5Cg1GaoIkBJQ4s"
}

let messages = [
    {role:"human",content:"北京天气如何"},
    ai_message,
    tool_message
]

// let resp = await llmWithTool.invoke(messages)
let resp = await llm.invoke(messages)
console.log(resp) //她会从最近的tool_message里面获取工具对应的结果，此时不会去调用工具