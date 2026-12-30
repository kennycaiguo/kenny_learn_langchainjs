import { createAgent } from "langchain";
import {
    piiMiddleware
} from "langchain";
import { HumanMessage } from "@langchain/core/messages";
import dotenv from "dotenv";
import {ChatOpenAI} from "@langchain/openai";


// ==========================================
// 1. 自定义手机号检测函数
// ==========================================
function detectPhoneNumber(content) {
    const regex = /[0-9]{11}/g;

    return [...content.matchAll(regex)].map((m) => ({
        text: m[0],
        start: m.index,
        end: m.index + m[0].length,
    }));
}

// 2. 初始化模型
const model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

// 3. 创建 Agent
const agent = createAgent({
    model,
    tools: [],

    middleware: [
        // 邮箱：直接脱敏
        piiMiddleware("api_key", {
            strategy: "hash",
            applyToInput: true,
            detector:"sk-[a-zA-Z0-9]+"
        }),

        // 银行卡：掩码处理
        piiMiddleware("phone_number", {
            strategy: "mask",
            applyToInput: true,
            detector:detectPhoneNumber
        }),

    ],
});

// 4. 测试第一组数据
const response = await agent.invoke({
    messages: [
        new HumanMessage(`
    这是不是有效的 API_KEY： sk-awef23AFEfaafaefa
    帮我给这个号码打电话： 12345612345
    访问 https://localhost:12345
    `),
    ],
});

// 5. 打印消息
for (const msg of response.messages) {
    console.log("\n========== 消息 ==========");
    console.log("类型:", msg.constructor.name);
    console.log("内容:", msg.content);
}

