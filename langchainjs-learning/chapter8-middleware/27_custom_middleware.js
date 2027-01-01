import { createAgent, createMiddleware, HumanMessage } from "langchain";
import {ChatOpenAI} from "@langchain/openai";

// 1. 定义 beforeModel 钩子
const beforeModelMiddleware = createMiddleware({
    name: "BeforeModelMiddleware",
    beforeModel: (state) => {
        const lastMsg = state.messages.at(-1);
        if (lastMsg) {
            lastMsg.content += " -> before_model <- ";
        }
    },
});

// 2. 定义 afterModel 钩子
const afterModelMiddleware = createMiddleware({
    name: "AfterModelMiddleware",
    afterModel: (state) => {
        const lastMsg = state.messages.at(-1);
        if (lastMsg) {
            lastMsg.content += " -> after_model <- ";
        }
    },
});

// 3. 定义 beforeAgent 钩子
const beforeAgentMiddleware = createMiddleware({
    name: "BeforeAgentMiddleware",
    beforeAgent: (state) => {
        const lastMsg = state.messages.at(-1);
        if (lastMsg) {
            lastMsg.content += " -> before_agent <- ";
        }
    },
});

// 4. 定义 afterAgent 钩子
const afterAgentMiddleware = createMiddleware({
    name: "AfterAgentMiddleware",
    afterAgent: (state) => {
        const lastMsg = state.messages.at(-1);
        if (lastMsg) {
            lastMsg.content += " -> after_agent <- ";
        }
    },
});

let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{baseURL:process.env.OLLAMA_HOST_OPENAI}
})


// 创建 Agent
const agent = createAgent({
    model:model, // 替换为你的模型实例或模型标识字符串
    middleware: [
        beforeModelMiddleware,
        afterModelMiddleware,
        beforeAgentMiddleware,
        afterAgentMiddleware,
    ],
});

// 执行调用
const response = await agent.invoke({
    messages: [new HumanMessage("你好啊")],
});

for (const msg of response.messages) {
    console.log(`[${msg.type}]: ${msg.content}`);
}
