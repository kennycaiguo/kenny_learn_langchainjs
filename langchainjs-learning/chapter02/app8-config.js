//不是正确的配置方法
import {ChatOpenAI} from "@langchain/openai";

const llm = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})
//
// let config={
//     runName:"config_demo",
//     tags:"study",
//     metadata:{userId:"123"},
//     configurable:{
//         model:"bzwear/gemma-prism:v2-q4",
//         modelProvider:"openai",
//         temperature:0.1,
//         maxTokens:1000
//     }
// }

let resp = await llm.invoke("说一个关于猫子的笑话",{
    configurable:{
        model:"bzwear/gemma-prism:v2-q4",
        temperature:0.1,
        maxTokens:1000
    }
})
console.log(resp)

//注意，这种写法不会报错，但是配置不起作用,需要动态修改模型的话，使用await initChatModel函数来创建模型