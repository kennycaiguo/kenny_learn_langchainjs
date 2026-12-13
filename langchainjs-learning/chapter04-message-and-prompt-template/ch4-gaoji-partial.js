//原始模板
import {ChatPromptTemplate} from "@langchain/core/prompts";

let template = ChatPromptTemplate.fromMessages([
    ["system", "你是{role}，目标用户是{audience}"],
    ["user", "{task}"]
])

//部分填充
let client_support_tpl = await template.partial({
    role:"客服专员",audience:"普通客户"
})

// 现在只需要提供 task
let msg =await client_support_tpl.invoke({task:"解析退款政策"})

console.log(msg)