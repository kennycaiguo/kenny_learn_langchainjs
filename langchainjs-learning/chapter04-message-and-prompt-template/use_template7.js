import {ChatPromptTemplate, HumanMessagePromptTemplate, SystemMessagePromptTemplate} from "@langchain/core/prompts";

let sys_msg_prompt =SystemMessagePromptTemplate.fromTemplate("你是一个{role}")
let hum_msg_prompt = HumanMessagePromptTemplate.fromTemplate("给我解释{concept}，用浅显易懂的语言")

let prompt = ChatPromptTemplate.fromMessages([
    sys_msg_prompt,hum_msg_prompt
])

let msgs =await prompt.invoke({role:"物理学家",concept:"相对论"})
console.log(msgs)
