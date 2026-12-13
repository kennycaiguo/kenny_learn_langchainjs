import { ChatPromptTemplate } from "@langchain/core/prompts";

// 1. 创建第一个提示词模板
const template1 = ChatPromptTemplate.fromMessages([
    ["system", "你是助手"]
]);

// 2. 创建第二个提示词模板
const template2 = ChatPromptTemplate.fromMessages([
    ["human", "{input}"]
]);

// 3. 组合提示词模板
const combined = ChatPromptTemplate.fromMessages([
    template1,
    template2
]);

// 4. 调用组合后的模板
const prompt = await combined.invoke({
    input: "你好，请介绍一下自己"
});

console.log(prompt);
//注意，这个案例chatgpt是错误的。不需要...template1,直接使用template1就好了