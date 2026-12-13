
// 定义可复用的部分
import {ChatPromptTemplate} from "@langchain/core/prompts";

let role_part = "你是一个{domain}专家。"
let style_part = "回答风格：{style}。"
let constraint_part = "限制：{constraint}。"

let full_tmp = role_part + style_part + constraint_part

let template = ChatPromptTemplate.fromMessages([
    ["system",full_tmp],
    ["user", "{question}"]
])

let msg =await template.invoke({
    domain:"Python",style:"简明扼要",constraint:"使用一句话回答问题",question:"python中列表和set的区别是什么？"
})

console.log(msg)