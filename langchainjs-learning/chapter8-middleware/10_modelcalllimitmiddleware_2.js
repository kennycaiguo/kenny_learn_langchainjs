//整个会话限制-抛异常，就是把exitBehavior改为“error”
import { ChatDeepSeek } from "@langchain/deepseek";
import { HumanMessage } from "@langchain/core/messages";
import { createAgent, modelCallLimitMiddleware } from "langchain";
import { MemorySaver } from "@langchain/langgraph";

// ==========================================
// 2. 初始化 DeepSeek 模型
// ==========================================
const model = new ChatDeepSeek({
    model: "lfm3:1.7b",
    apiKey:"ollama" ,
    configuration: {
        baseURL:process.env.OLLAMA_HOST_OPENAI,
    },
});

// 1. 创建 Agent
const agent = createAgent({
    model,
    checkpointer: new MemorySaver(), // threadLimit 需要 checkpointer
    tools: [],
    middleware: [
        modelCallLimitMiddleware({
            threadLimit: 2, // 每个线程最多 2 次模型调用
            // runLimit: 5, // 每次运行最多 5 次模型调用
            exitBehavior: "error", // 抛异常
        }),
    ],
});

// 2. 遍历并打印消息
function prettyIterateMsg(messages) {
    for (const msg of messages) {
        if (typeof msg.prettyPrint === "function") {
            msg.prettyPrint();
        } else {
            console.log(msg);
        }
    }
}

// 3. 配置线程 ID
const config = {
    configurable: {
        thread_id: "1",
    },
};

// 4. 第一次调用
const responseFirst = await agent.invoke(
    {
        messages: [new HumanMessage("你好")],
    },
    config
);

console.log("=".repeat(30), "> first <", "=".repeat(30));
prettyIterateMsg(responseFirst.messages);

// 5. 第二次调用
const responseSecond = await agent.invoke(
    {
        messages: [new HumanMessage("你是谁？")],
    },
    config
);

console.log("=".repeat(30), "> second <", "=".repeat(30));
prettyIterateMsg(responseSecond.messages);

// 6. 第三次调用
const responseThird = await agent.invoke(
    {
        messages: [new HumanMessage("你能帮我做什么？")],
    },
    config
);

console.log("=".repeat(30), "> third <", "=".repeat(30));
prettyIterateMsg(responseThird.messages);
