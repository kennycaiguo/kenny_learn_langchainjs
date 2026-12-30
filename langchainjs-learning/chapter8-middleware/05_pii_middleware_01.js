import { createAgent } from "langchain";
import {
    piiMiddleware
} from "langchain";
import { HumanMessage } from "@langchain/core/messages";
import dotenv from "dotenv";
import {ChatOpenAI} from "@langchain/openai";

// 1. 加载环境变量
dotenv.config({ override: true });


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
        piiMiddleware("email", {
            strategy: "redact",
            applyToInput: true,
        }),

        // 银行卡：掩码处理
        piiMiddleware("credit_card", {
            strategy: "mask",
            applyToInput: true,
        }),

        // URL：哈希处理
        piiMiddleware("url", {
            strategy: "hash",
            applyToInput: true,
        }),

        // MAC 地址：掩码处理
        piiMiddleware("mac_address", {
            strategy: "mask",
            applyToInput: true,
        }),

        // IP 地址：直接阻止
        piiMiddleware("ip", {
            strategy: "block",
            applyToInput: true,
        }),
    ],
});

// 4. 测试第一组数据
const response = await agent.invoke({
    messages: [
        new HumanMessage(`
      帮我向 156168188@qq.com 发送一封邮件
      同时查看银行卡号：5105-1051-0510-5100 的余额
      访问 https://localhost:12345
      确认这是不是 MAC地址：11-11-11-11-11-11
    `),
    ],
});

// 5. 打印消息
for (const msg of response.messages) {
    console.log("\n========== 消息 ==========");
    console.log("类型:", msg.constructor.name);
    console.log("内容:", msg.content);
}

// 6. 测试 IP 地址拦截
try {
    const response1 = await agent.invoke({
        messages: [
            new HumanMessage(
                "看看这个 IP 能不能 ping 通：192.168.10.1"
            ),
        ],
    });

    for (const msg of response1.messages) {
        console.log(msg.content);
    }

} catch (error) {
    console.log(
        "============================== -> 抛异常 <- =============================="
    );

    console.log(`检测到 IP，抛出异常：${error.message}`);
}
