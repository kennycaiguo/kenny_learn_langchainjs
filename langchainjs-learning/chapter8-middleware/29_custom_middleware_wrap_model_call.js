
import { createAgent, createMiddleware } from "langchain";
import {ChatOpenAI} from "@langchain/openai";

// 1. 定义 wrapModelCall 中间件
const wrapModelCallMiddleware = createMiddleware({
    name: "WrapModelCallMiddleware",

    wrapModelCall: async (request, handler) => {

        // 2. 模型调用之前：修改最后一条消息
        const messages = [...request.messages];

        const lastMessage = messages[messages.length - 1];

        if (lastMessage) {
            messages[messages.length - 1] =
                lastMessage.content instanceof Array
                    ? {
                        ...lastMessage,
                        content: [
                            ...lastMessage.content,
                            {
                                type: "text",
                                text: " -> wrap_model_call_before <- ",
                            },
                        ],
                    }
                    : {
                        ...lastMessage,
                        content:
                            String(lastMessage.content) +
                            " -> wrap_model_call_before <- ",
                    };
        }

        console.log("模型调用之前：", messages);

        // 3. 将修改后的请求传递给模型
        const response = await handler({
            ...request,
            messages,
        });

        // 4. 模型调用之后：修改模型响应
        const result = response.result;

        if (result?.content !== undefined) {
            const content = result.content;

            if (typeof content === "string") {
                result.content =
                    content + " -> wrap_model_call_after <- ";
            } else if (Array.isArray(content)) {
                result.content = [
                    ...content,
                    {
                        type: "text",
                        text: " -> wrap_model_call_after <- ",
                    },
                ];
            }
        }

        console.log("模型调用之后：", result);

        // 5. 返回修改后的响应
        return response;
    },
});

let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }

})
// 6. 创建 Agent
const agent = createAgent({
    model,
    tools: [],
    middleware: [wrapModelCallMiddleware],
});

// 7. 调用 Agent
const response = await agent.invoke({
    messages: [
        {
            role: "user",
            content: "你好啊",
        },
    ],
});

// 8. 打印消息
for (const msg of response.messages) {
    console.log("\n角色:", msg.type);
    console.log("内容:", msg.content);
}
