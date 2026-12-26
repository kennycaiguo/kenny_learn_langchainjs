
//在langchainjs中，工具需要使用tool包装函数来生成，否则没有效果
import { HumanMessage, ToolMessage } from "@langchain/core/messages";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";

// 1. 定义天气工具
const getWeather = tool(
    async ({ city }) => {
        return `${city}天气晴朗`;
    },
    {
        name: "get_weather",
        description: "获取天气的工具",
        schema: z.object({
            city: z.string().describe("城市名称"),
        }),
    }
);

//  model 已经初始化
let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

// 2. 将模型和工具绑定
const modelWithTools = model.bindTools([getWeather]);

// 3. 初始化消息列表
const messages = [
    new HumanMessage("今天北京天气如何"),
];

// 4. 模型生成工具调用请求
const response = await modelWithTools.invoke(messages);

// 5. 将 AIMessage 添加到消息列表
messages.push(response);

// 6. 获取工具调用请求
const toolCalls = response.tool_calls;

// 7. 执行工具调用
for (const toolCall of toolCalls) {
    if (toolCall.name === "get_weather") {
        // 执行工具
        const toolResponse = await getWeather.invoke(toolCall.args);

        // 创建 ToolMessage
        const toolMessage = new ToolMessage({
            content: toolResponse,
            tool_call_id: toolCall.id,
            name: toolCall.name,
        });

        // 添加工具响应消息
        messages.push(toolMessage);
    }
}

// 8. 打印消息列表
console.log("=====================> messages <=====================");

for (const msg of messages) {
    console.log(msg.toString());
}

console.log("=====================> messages <=====================");

// 9. 再次调用模型，获取最终回答
const finalResponse = await modelWithTools.invoke(messages);

console.log("final_response:");
console.log(finalResponse.content);
