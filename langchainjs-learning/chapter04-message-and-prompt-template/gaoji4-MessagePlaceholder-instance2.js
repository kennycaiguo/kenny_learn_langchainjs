import {ChatPromptTemplate, MessagesPlaceholder} from "@langchain/core/prompts";
import {HumanMessage} from "langchain";

let template = ChatPromptTemplate.fromMessages([
    ["system", "你是一个非常友好的AI助手"],
    new MessagesPlaceholder("history"),
    ["human", "{question}"]
])

let pmtValue = await  template.invoke({
   history:[
       ["human", "5 + 2 = ?"],
       ["ai", "5 + 2 = 7"]
   ],
   question:"结果再乘以4呢？"
})

console.log(pmtValue)