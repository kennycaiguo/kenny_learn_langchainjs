import "dotenv/config"
import {ChatOpenAI} from "@langchain/openai";
import {HumanMessage, SystemMessage} from "langchain";
import {ChatPromptTemplate} from "@langchain/core/prompts";


//测试用户消息里面的name字段
const llm = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

let topic = "Python"
let difficulty = "初学者"

// 1. 创建提示词模板
const promptTemplate = ChatPromptTemplate.fromMessages([
    ["system", "你是一个AI开发工程师. 你的名字是 {name}."],
    ["human", "{user_input}"]
]);

// 2. 调用 invoke() 方法，传入模板参数
const prompt = await promptTemplate.invoke({
    name: "小谷AI",
    user_input: "你能帮我做什么?"
});

//用生成的提示词来调用大模型
let resp = await llm.invoke(prompt)
console.log(`AI 回复：${resp.content}...\\n`)