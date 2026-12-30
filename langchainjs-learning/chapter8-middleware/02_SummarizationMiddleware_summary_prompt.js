import {ChatOpenAI} from "@langchain/openai";
import {HumanMessage, SystemMessage, AIMessage, createAgent, summarizationMiddleware} from "langchain";
import {ChatOllama} from "@langchain/ollama";

let llm = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

let customProfile = {
    "max_input_tokens": 128_000
}

const messages = [
    new SystemMessage("你是个非常友好的AI助手"),
    new HumanMessage("你好啊，我是老王，你是谁？"),
    new AIMessage("你好老王，我是小王"),
    new HumanMessage("好的小王，很高兴认识你"),
    new AIMessage("你高兴得太早了"),
    new HumanMessage("呵呵，你什么意思")
]

let model = new ChatOpenAI({
    model:"qwen3-vl:4b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

let agent = createAgent({
    model:model,
    middleware:[
        summarizationMiddleware({
            model:llm,
            trigger:[
                { tokens: 100 },
                { messages: 6 },
                { fraction: 0.001 },
            ],
            // 摘要完成后保留最近 2 条消息
            keep: {
                messages: 2,
            },
            summaryPrompt:"对历史消息摘要，消息列表如下\n{messages}"
        })
    ]
})

try {
    const response = await agent.invoke({
        messages,
    });

    // 打印全部消息
    for (const msg of response.messages) {
        console.log("\n==============================");

        console.log("消息类型:", msg.type);

        console.log("消息内容:", msg.content);
    }
} catch (error) {
    console.error("Agent 执行失败:", error);
}