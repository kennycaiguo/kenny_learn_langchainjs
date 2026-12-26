
import { ChatOpenAI } from "@langchain/openai";
import { createAgent } from "langchain";

// 1. 初始化模型
const model = new ChatOpenAI({
    model: "lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
});

// 2. 创建 agent（一步完成）
const agent = createAgent({
    model,
    tools: [],
    systemPrompt: "Agent 的行为指令", // 可选
    name:"chatAssistant"
});

// 3. 调用
const result = await agent.invoke({
    messages: [
        {
            role: "user",
            content: "巴西上最长的河流是哪一条？",
        },
    ],
});

// 4. 输出结果
console.log(typeof result);
console.dir(result, { depth: null });
