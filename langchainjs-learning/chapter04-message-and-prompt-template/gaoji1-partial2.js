//原始模板
import {ChatPromptTemplate} from "@langchain/core/prompts";

let template = ChatPromptTemplate.fromMessages([
    ["system", "你是{department}的{role}"],
    ["user", "{task}"]
])

//部分填充,成为it部门的模板
let it_tpl = await template.partial({
    department:"it部门",role:"技术支持"
})
//部分填充,成为销售部门的模板
let sales_tpl = await template.partial({
    department:"销售部门",
    role:"销售顾问"
})
// 现在只需要提供 task
let msg =await it_tpl.invoke({task:"解析一下今年有什么新技术"})
console.log(msg)
console.log("=================================")
let msg2 = await sales_tpl.invoke({task:"为什么每年年底汽车会促销"})
console.log(msg2)
