
import { ChatOpenAI } from "@langchain/openai";
import { createAgent } from "langchain";


// 2. 创建 agent（一步完成）
const agent = createAgent({
    //模型可以传递模型实例或者模型的名称，必须是存在的,而且需要在前面指定模型提供商，本地是ollama:
    model:"ollama:bzwear/gemma-prism:v2-q4",
    tools: [],
    systemPrompt: "Agent 的行为指令", // 可选
});

// 3. 调用
const result = await agent.invoke({
    messages: [
        {
            role: "user",
            content: "巴西上最长的河流是哪一条？",
        },
    ],
});

// 4. 输出结果
console.log(typeof result);
console.dir(result, { depth: null });
