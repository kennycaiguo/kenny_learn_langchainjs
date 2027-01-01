import {
    createAgent,
    createMiddleware,
    tool,
    AIMessage,
    SystemMessage,
} from "langchain";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";

// 1. 定义工具
const getNews = tool(
    async () => {
        return "美加墨世界杯今日开幕";
    },
    {
        name: "get_news",
        description: "获取当日新闻",
        schema: z.object({}),
    }
);

// 2. 在模型执行前触发，允许跳转到 "tools" 节点
const forceToolFirst = createMiddleware({
    name: "ForceToolFirst",
    beforeModel: {
        canJumpTo: ["tools"],
        hook: (state, runtime) => {
            const lastMsg = state.messages[state.messages.length - 1];
            const text = lastMsg?.content;

            if (typeof text === "string" && text.toLowerCase().includes("direct tool")) {
                console.log("[MIDDLEWARE] beforeModel: jumpTo='tools'");

                // 人工构造 AIMessage 欺骗系统执行工具调用
                const fakeToolCall = new AIMessage({
                    content: "人工构造的消息",
                    tool_calls: [
                        {
                            name: "get_news",
                            args: {},
                            id: "call_force_weather_001",
                        },
                    ],
                });

                // JS 中使用 camelCase: jumpTo
                return {
                    messages: [fakeToolCall],
                    jumpTo: "tools",
                };
            }
            return;
        },
    },
});

// 3. 在模型执行生成之后触发，允许重新跳转回 "model" 节点
const retryWithExtraInstruction = createMiddleware({
    name: "RetryWithExtraInstruction",
    afterModel: {
        canJumpTo: ["model"],
        hook: (state, runtime) => {
            // 倒序查找最近一条 human 消息
            let userText = "";
            for (let i = state.messages.length - 1; i >= 0; i--) {
                const msg = state.messages[i];
                if (msg.type === "human") {
                    userText = typeof msg.content === "string" ? msg.content : "";
                    break;
                }
            }

            if (userText.toLowerCase().includes("retry model")) {
                // 防止死循环：检查是否已注入过特殊系统提示
                const alreadyInjected = state.messages.some(
                    (msg) =>
                        typeof msg.content === "string" &&
                        msg.content.includes("你必须以【二次回答】开头")
                );
                if (alreadyInjected) {
                    return;
                }

                console.log("[MIDDLEWARE] afterModel: jumpTo='model' with extra system instruction");

                return {
                    messages: [
                        new SystemMessage("你必须以【二次回答】开头，并且只用一句话回答。"),
                    ],
                    jumpTo: "model",
                };
            }
            return;
        },
    },
});

// 4. 在模型执行前触发，允许直接跳转到 "end" 节点（强行终止）
const overflowContextProcessor = createMiddleware({
    name: "OverflowContextProcessor",
    beforeModel: {
        canJumpTo: ["end"],
        hook: (state, runtime) => {
            const lastMsg = state.messages[state.messages.length - 1];
            const text = lastMsg?.content;

            if (typeof text === "string" && text.includes("overflow")) {
                console.log("[MIDDLEWARE] beforeModel: jumpTo='end' when context window overflow");

                return {
                    messages: [new AIMessage("上下文窗口溢出，终止")],
                    jumpTo: "end",
                };
            }
            return;
        },
    },
});

let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

// 5. 创建 Agent
const agent = createAgent({
    model: model, // 替换为你的模型配置（如 "openai:gpt-4o-mini" 或 ChatModel 实例）
    tools: [getNews],
    middleware: [
        forceToolFirst,
        retryWithExtraInstruction,
        overflowContextProcessor,
    ],
});

// 辅助打印函数（替代 Python 的 msg.pretty_print()）
function printMessages(messages) {
    for (const msg of messages) {
        console.log(`=== [${msg.type.toUpperCase()}] ===`);
        if (msg.content) {
            console.log(msg.content);
        }
        if ("tool_calls" in msg && msg.tool_calls?.length) {
            console.log("Tool Calls:", JSON.stringify(msg.tool_calls, null, 2));
        }
    }
}

async function runOnce(userInput) {
    const result = await agent.invoke({
        messages: [{ role: "user", content: userInput }],
    });
    printMessages(result.messages);
}

async function main() {
    // Case 1: 直接跳 tools
    console.log("=".repeat(30), "-> Case 1 <-", "=".repeat(30));
    await runOnce("请帮我查今日新闻 direct tool");

    // Case 2: 输出后跳回 model
    console.log("=".repeat(30), "-> Case 2 <-", "=".repeat(30));
    await runOnce("请随便介绍一下 LangChain retry model");

    // Case 3: 上下文溢出直接终止
    console.log("=".repeat(30), "-> Case 3 <-", "=".repeat(30));
    await runOnce("你好 overflow");

    // Case 4: 正常流程
    console.log("=".repeat(30), "-> Case 4 <-", "=".repeat(30));
    await runOnce("今日新闻摘要？");
}

main();
