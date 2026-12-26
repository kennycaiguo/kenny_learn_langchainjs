import "dotenv/config"
import {ChatOpenAI} from "@langchain/openai";
import {HumanMessage, SystemMessage} from "langchain";

//测试用户消息里面的name字段
const llm = new ChatOpenAI({
    // model:"lfm3:1.7b", //无法区分name
    // model:"bzwear/gemma-prism:v2-q4", //无法区分name
    // model:"okamototk/deepseek-r1:8b", //无法区分name
    // model:"gemma4:12b", //无法区分name
    // model:"dengcao/Qwen3-Reranker-8B:Q5_K_M", //无法区分name
    model:"qwen3.5:9b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

let messages = [
   new SystemMessage("你是一个信息抽取器。你会收到多条来自不同发言者的 user 消息。每条消息可能带有 name 字段。你的任务是：严格根据每条消息的 name 提取发言者及其观点，并输出JSON。禁止使用“第一个人/第二个人”这种相对称呼。若某条消息没有 name，则输出 unknown。输出格式：{\"speakers\":[{\"name\":\"...\",\"claim\":\"...\"}]}"),
   new HumanMessage(
       {
           content:"我认为 1+1=2",
           name:"Bob"
       }
   ),
   new HumanMessage(
       {
           content:"我认为 1+1>2",
           name:"Tom"
       }
   ),
   new HumanMessage(
       {
           content:"请列出谁说了什么，不要判断对错。",
           name:"audience"
       }
   ),

]

let resp = await llm.invoke(messages)
console.log(resp.content)