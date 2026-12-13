import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { HumanMessage, AIMessage } from "@langchain/core/messages";

const promptWithHistory = ChatPromptTemplate.fromMessages([
    ["system", "你是一个乐于助人的 AI 助手。"],
    new MessagesPlaceholder("chat_history"), // 历史消息占位符
    ["human", "{input}"],
]);

// 传入历史消息列表进行格式化
const result = await promptWithHistory.invoke({
    chat_history: [
        new HumanMessage("你好，我叫小明"),
        new AIMessage("你好小明！有什么我可以帮你的？"),
    ],
    input: "我刚才说我叫什么？",
});

console.log(result.messages)
console.log(result.messages.length)
