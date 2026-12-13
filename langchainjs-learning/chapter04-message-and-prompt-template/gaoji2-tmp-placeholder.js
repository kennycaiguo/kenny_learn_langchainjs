import {ChatPromptTemplate} from "@langchain/core/prompts";

let template = ChatPromptTemplate.fromMessages([
    ["system", "你是一个有用的AI助手"],
    ["placeholder", "{conversation}"]
])

let pmtValue =await template.invoke({
    conversation: [
        ["human", "你好!"],
        ["ai", "今天我能帮你做什么？"],
        ["human", "你能给我做一个冰激凌吗？"],
        ["ai", "抱歉，我没有这样的能力"]
    ]
})

console.log(pmtValue)