import "dotenv/config"
import {ChatOpenAI} from "@langchain/openai";
import {HumanMessage, SystemMessage} from "langchain";
import {ChatPromptTemplate} from "@langchain/core/prompts";
import {PromptTemplate} from "@langchain/core/prompts";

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

//ok,新版本的langchainjs建议使用ChatPromptTemplate而不使用PromptTemplate
//因为ChatPromptTemplate更容易使用，效果更好
let tpl = ChatPromptTemplate.fromTemplate(`你是一个${difficulty}级别的编程导师。请用简单易懂的语言解释${topic}。`)
//ok
// let tpl = PromptTemplate.fromTemplate(`你是一个${difficulty}级别的编程导师。请用简单易懂的语言解释${topic}。`)

//使用模板生成提示词
let prompt = await tpl.format({difficulty:difficulty,topic:topic})

let resp = await llm.invoke(prompt)
console.log(`AI 回复：${resp.content}...\\n`)