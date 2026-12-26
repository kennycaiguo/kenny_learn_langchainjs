import {ChatOpenAI} from "@langchain/openai";

const llm = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    },
    extraBody:{type:"disabled"} //注意，python中的extra_body对应js的extraBody
})

let resp = await llm.invoke("你好，用一句话回答")
console.log(resp)
// console.log(resp.content)