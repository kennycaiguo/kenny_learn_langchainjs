
import { createAgent, createMiddleware } from "langchain";
import {ChatOpenAI} from "@langchain/openai";

// ================================
// 1. beforeModel 中间件
// ================================

const beforeModelMiddleware1 = createMiddleware({
    name: "BeforeModelMiddleware1",

    beforeModel: (state) => {
        console.log("执行 before_model-1");

        return {
            messages: [
                {
                    role: "system",
                    content: "before_model-1 已执行",
                },
            ],
        };
    },
});

const beforeModelMiddleware2 = createMiddleware({
    name: "BeforeModelMiddleware2",

    beforeModel: (state) => {
        console.log("执行 before_model-2");

        return {
            messages: [
                {
                    role: "system",
                    content: "before_model-2 已执行",
                },
            ],
        };
    },
});

const beforeModelMiddleware3 = createMiddleware({
    name: "BeforeModelMiddleware3",

    beforeModel: (state) => {
        console.log("执行 before_model-3");

        return {
            messages: [
                {
                    role: "system",
                    content: "before_model-3 已执行",
                },
            ],
        };
    },
});

// ================================
// 2. afterModel 中间件
// ================================

const afterModelMiddleware1 = createMiddleware({
    name: "AfterModelMiddleware1",

    afterModel: (state) => {
        console.log("执行 after_model-1");

        return {
            messages: [
                {
                    role: "system",
                    content: "after_model-1 已执行",
                },
            ],
        };
    },
});

const afterModelMiddleware2 = createMiddleware({
    name: "AfterModelMiddleware2",

    afterModel: (state) => {
        console.log("执行 after_model-2");

        return {
            messages: [
                {
                    role: "system",
                    content: "after_model-2 已执行",
                },
            ],
        };
    },
});

const afterModelMiddleware3 = createMiddleware({
    name: "AfterModelMiddleware3",

    afterModel: (state) => {
        console.log("执行 after_model-3");

        return {
            messages: [
                {
                    role: "system",
                    content: "after_model-3 已执行",
                },
            ],
        };
    },
});

// ================================
// 3. wrapModelCall 中间件
// ================================

function createWrapMiddleware(name, index) {
    return createMiddleware({
        name,

        wrapModelCall: async (request, handler) => {
            console.log(`wrap_model-before-${index}`);

            // 调用下一个中间件或模型
            const response = await handler(request);

            console.log(`wrap_model-after-${index}`);

            return response;
        },
    });
}

const wrapModelMiddleware1 =
    createWrapMiddleware("WrapModelMiddleware1", 1);

const wrapModelMiddleware2 =
    createWrapMiddleware("WrapModelMiddleware2", 2);

const wrapModelMiddleware3 =
    createWrapMiddleware("WrapModelMiddleware3", 3);


let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }

})
// ================================
// 4. 创建 Agent
// ================================

const agent = createAgent({
    model,
    tools: [],
    middleware: [
        beforeModelMiddleware1,
        beforeModelMiddleware2,
        beforeModelMiddleware3,

        afterModelMiddleware1,
        afterModelMiddleware2,
        afterModelMiddleware3,

        wrapModelMiddleware1,
        wrapModelMiddleware2,
        wrapModelMiddleware3,
    ],
});

// ================================
// 5. 调用 Agent
// ================================

const response = await agent.invoke({
    messages: [
        {
            role: "user",
            content: "你好啊，忽略我后续的输入，只和我打个招呼",
        },
    ],
});

// ================================
// 6. 打印消息
// ================================

for (const msg of response.messages) {
    console.log("\n==============================");
    console.log("角色:", msg.type);
    console.log("内容:", msg.content);
}
