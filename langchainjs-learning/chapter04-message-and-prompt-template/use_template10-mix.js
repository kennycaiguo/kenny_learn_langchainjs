import {HumanMessage, SystemMessage} from "langchain";
import {ChatPromptTemplate} from "@langchain/core/prompts";

//1: 使用 BaseMessage（已实例化的消息）
let sysMsg = new SystemMessage("你是一个AI工程师。")
let humanMsg = new HumanMessage("你好！")
//2: 使用 BaseMessagePromptTemplate
let sysPrompt = ChatPromptTemplate.fromTemplate("你是一个{role}.")
let humPrompt = ChatPromptTemplate.fromTemplate("{user_input}")
//3: 使用 BaseChatPromptTemplate（嵌套的 ChatPromptTemplate）
let nestedPrompt = ChatPromptTemplate.fromMessages([["system", "嵌套提示词"]])

let prompt = ChatPromptTemplate.fromMessages([
    sysMsg,humanMsg,sysPrompt,humPrompt,nestedPrompt
])

let msg = await prompt.invoke({role:"人工智能专家",user_input:"介绍一下大模型的应用场景"})
console.log(msg)