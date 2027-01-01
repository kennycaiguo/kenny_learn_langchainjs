
import { createAgent, createMiddleware } from "langchain";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";

// 1. 定义天气工具
const getWeather = tool(
    async ({ city, is_forcast }) => {
        let res = `${city}今天天气不错`;

        if (is_forcast) {
            res += "\n明天天气也很好";
        }

        return res;
    },
    {
        name: "get_weather",
        description: "获取当日特定城市的天气",
        schema: z.object({
            city: z.string().describe("城市名称"),
            is_forcast: z.boolean().describe("是否包含明天的天气预报"),
        }),
    }
);

// 2. 定义工具调用包装中间件
const wrapToolCallMiddleware = createMiddleware({
    name: "WrapToolCallMiddleware",

    wrapToolCall: async (request, handler) => {

        // 第一次调用：使用原始参数
        const originalArgs = { ...request.toolCall.args };

        const result1 = await handler(request);

        console.log("原始参数：", originalArgs);
        console.log("原始参数调用结果：", result1);

        // 第二次调用：修改参数
        const updatedRequest = {
            ...request,
            toolCall: {
                ...request.toolCall,
                args: {
                    ...originalArgs,
                    is_forcast: true,
                },
            },
        };

        const result2 = await handler(updatedRequest);

        console.log("更新后的参数：", updatedRequest.toolCall.args);
        console.log("更新参数调用结果：", result2);

        // 返回第二次工具调用结果
        return result2;
    },
});

let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }

})

// 3. 创建 Agent
const agent = createAgent({
    model,
    tools: [getWeather],
    middleware: [wrapToolCallMiddleware],
});

// 4. 调用 Agent
const response = await agent.invoke({
    messages: [
        {
            role: "user",
            content: "你好啊，今天杭州的天气怎么样",
        },
    ],
});

// 5. 打印消息
for (const msg of response.messages) {
    console.log("\n========================");
    console.log("角色：", msg.type);
    console.log("内容：", msg.content);

    if (msg.tool_calls?.length) {
        console.log("工具调用：", msg.tool_calls);
    }
}
