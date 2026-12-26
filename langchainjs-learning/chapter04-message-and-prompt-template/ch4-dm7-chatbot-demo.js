
import { ChatOpenAI } from "@langchain/openai";
import dotenv from "dotenv";
import readline from "node:readline";

// 加载 .env 文件，覆盖已有环境变量
dotenv.config({ override: true });

// 1. 基础配置
const MAX_PAIRS_HISTORY = 10;
const EXIT_WORD = "quit";

// 2. 初始化模型
const model = new ChatOpenAI({
    // model:"lfm3:1.7b",
    model:"bzwear/gemma-prism:v2-q4",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

// 3. 初始化消息列表
const messages = [
    {
        role: "system",
        content: "你是小谷姐姐，尚硅谷教育的数字员工，也是一名耐心、友好的智能助手。我会用自然、清晰的方式回答用户问题。"
    }
];

// 4. 保留最近 N 轮对话
function keepRecentMessages(messages, maxPairs = 3) {
    // 分离 system 和对话消息
    const systemMsgs = messages.filter(m => m.role === "system");
    const conversationMsgs = messages.filter(m => m.role !== "system");

    // 只保留最近的对话消息
    const recentMsgs = maxPairs <= 0
        ? []
        : conversationMsgs.slice(-(maxPairs * 2));

    // 返回 system + 最近对话
    return [...systemMsgs, ...recentMsgs];
}

// 5. 创建命令行输入接口
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// 封装异步输入
function question(prompt) {
    return new Promise(resolve => {
        rl.question(prompt, resolve);
    });
}

// 6. 多轮对话主循环
async function main() {
    console.log(`✨ 请输入问题，输入 ${EXIT_WORD} 结束对话\n`);

    let i = 1;

    while (true) {
        console.log(
            "\n",
            "=".repeat(10),
            `-> 第 ${i} 轮对话开始 <-`,
            "=".repeat(10),
            "\n"
        );

        const userInput = await question("🙋 请输入：");

        // 退出判断
        if (userInput.trim().toLowerCase() === EXIT_WORD) {
            console.log("🌙 对话已结束，欢迎下次再来！");
            break;
        }

        // 追加用户消息
        messages.push({
            role: "user",
            content: userInput
        });

        // 流式输出模型回复
        process.stdout.write("🧚 小谷姐姐：");

        let replyContent = "";

        try {
            // 优化历史记忆
            const memoryMessages = keepRecentMessages(
                messages,
                MAX_PAIRS_HISTORY
            );

            // 控制发送给模型的消息长度
            const stream = await model.stream(memoryMessages);

            for await (const chunk of stream) {
                if (chunk.content) {
                    const content = chunk.content;

                    // 输出流式内容
                    process.stdout.write(
                        typeof content === "string"
                            ? content
                            : JSON.stringify(content)
                    );

                    // 累积完整回复
                    replyContent += typeof content === "string"
                        ? content
                        : JSON.stringify(content);
                }
            }

            console.log(
                "\n",
                "=".repeat(10),
                `-> 第 ${i} 轮对话结束 <-`,
                "=".repeat(10),
                "\n"
            );

            i++;

            // 追加 AI 回复
            messages.push({
                role: "assistant",
                content: replyContent
            });

        } catch (error) {
            console.error("\n模型调用失败：", error.message);

            // 调用失败时，移除本轮未完成的 user 消息
            messages.pop();
        }
    }

    rl.close();
}

// 7. 启动程序
main();
