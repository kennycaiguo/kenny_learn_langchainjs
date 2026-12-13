import {ChatPromptTemplate, MessagesPlaceholder} from "@langchain/core/prompts";
import {HumanMessage} from "langchain";

let template = ChatPromptTemplate.fromMessages([
    ["system", "You are a helpful assistant"],
    new MessagesPlaceholder("msgs")
])

let pmtValue = await  template.invoke({
    msgs:[new HumanMessage("hi")]
})

console.log(pmtValue)