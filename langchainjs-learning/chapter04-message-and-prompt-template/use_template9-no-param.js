import {ChatPromptTemplate, HumanMessagePromptTemplate, SystemMessagePromptTemplate} from "@langchain/core/prompts";

let template1 = ChatPromptTemplate.fromMessages([
    ["system", "我是一个人工智能助手"]
])
let template2= ChatPromptTemplate.fromMessages([
    ["human", "很高兴认识你,我的问题是：世界上的7大奇迹是什么？"]
])

let prompt = ChatPromptTemplate.fromMessages([
    template1,template2
])

let msgs =await prompt.invoke({name:"小智",question:"花儿为什么那样红？"})
console.log(msgs)
