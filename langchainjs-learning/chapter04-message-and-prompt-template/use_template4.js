import { ChatPromptTemplate } from "@langchain/core/prompts";

const promptTemplate = ChatPromptTemplate.fromMessages([
    ["system", "你是一个AI开发工程师. 你的名字是 {name}."],
    ["human", "你能开发哪些AI应用?"],
    ["ai", "我能开发很多AI应用, 比如聊天机器人, 图像识别, 自然语言处理等."],
    ["human", "{user_input}"]
]);

// 调用测试
const formattedPrompt = await promptTemplate.invoke({
    name: "美美",
    user_input: "如何理解闭包？",
});

console.log(formattedPrompt.messages)
console.log(formattedPrompt.messages.length)
