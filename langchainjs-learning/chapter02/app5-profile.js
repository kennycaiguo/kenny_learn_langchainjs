import {ChatOpenAI} from "@langchain/openai";

let llm = new ChatOpenAI({
    model:"lfm3:1.7b",
    // model:"gemma4:12b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

console.log(llm.profile)  // {}
