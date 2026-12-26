//批量调用方式，一次性接受使用响应,python版本的langchain有一个batch_as_completed,这个方法langchainjs是没有的！！！
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "langchain";

let llm =new ChatOpenAI(
    {
        model:"lfm3:1.7b",
        apiKey:"ollama",
        configuration:{
            baseURL:process.env.OLLAMA_HOST_OPENAI
        }
    }
)

let messages = [
    "你好，你是谁？",
    "2 + 3 * 5 = ?",
    "中国首都在哪里？"
]

let resps = await llm.batch(messages)

resps.forEach((res, idx) => {
  console.log(`第 ${idx + 1} 条:`, res.content);
});