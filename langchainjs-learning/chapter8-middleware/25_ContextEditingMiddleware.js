import {
    createAgent,
    tool,
    contextEditingMiddleware,
    ClearToolUsesEdit,
    HumanMessage,
    AIMessage,
} from "langchain";
import { MemorySaver } from "@langchain/langgraph";
import { z } from "zod";
import "dotenv/config";
import {ChatOpenAI} from "@langchain/openai";

let count = 0;

// 定义工具
const getWeather = tool(
    async ({ city }) => {
        return (
            `当前是第 ${count} 次调用工具，${city}今天天气晴朗` +
            `天气非常好，北风，非常适合出行，盼望着，盼望着，` +
            `春天来了。我喜欢春天，你喜欢吗，天气真的很不错` +
            `万里无云，天气晴朗，春和景明，哈哈哈哈哈哈，这是凑字数的` +
            `真不错，天气非常好，适合出行，这里token挺多的` +
            `可以出门玩，尅有跑步，钓鱼，爬山，一切都很好哈哈哈`
        );
    },
    {
        name: "get_weather",
        description: "查询指定城市天气",
        schema: z.object({
            city: z.string().describe("城市名称"),
        }),
    }
);

let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

// 创建 Agent
const agent = createAgent({
    model: model, // JS 中推荐使用 provider:model 格式（需确保已设置 DEEPSEEK_API_KEY）
    tools: [getWeather],
    middleware: [
        contextEditingMiddleware({
            edits: [
                new ClearToolUsesEdit({
                    trigger: { tokens: 50 }, // 对应 Python 的 trigger=50
                    keep: { messages: 0 },   // 对应 Python 的 keep=0
                }),
            ],
        }),
    ],
    checkpointer: new MemorySaver(), // JS 中对应 Python 的 InMemorySaver
});

const config = { configurable: { thread_id: "1" } };

// 循环调用测试
async function main() {
    for (let i = 0; i < 3; i++) {
        console.log("=".repeat(30), `当前是第 ${i + 1} 轮调用`, "=".repeat(30));
        count = i + 1;

        const response = await agent.invoke(
            {
                messages: [
                    new HumanMessage(`第 ${i + 1} 次询问：今天北京天气如何，一句话回答`),
                ],
            },
            config
        );

        console.log("---- 本次返回的 messages ----");
        for (const msg of response.messages) {
            // 检查是否为最终回复的 AIMessage（不包含 tool_calls）
            if (
                AIMessage.isInstance(msg) &&
                (!msg.tool_calls || msg.tool_calls.length === 0)
            ) {
                console.log(`本次token用量：`, msg.usage_metadata);
            }
        }
    }
}

main();
