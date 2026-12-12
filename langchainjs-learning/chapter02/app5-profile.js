import {ChatOpenAI} from "@langchain/openai";

let llm = new ChatOpenAI({
    model:"lfm3:1.7b",
    // model:"gemma4:12b",
    apiKey:"ollama",
    configuration:{
        baseURL:"http://localhost:11434/v1"
    }
})

console.log(llm.profile)  // {}
