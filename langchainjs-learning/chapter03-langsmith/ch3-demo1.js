import "dotenv/config"
import {ChatOpenAI} from "@langchain/openai";

const llm = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

const response = await llm.invoke("你好，请介绍一下自己",)

console.log(response.content)