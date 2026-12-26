
//在langchainjs中，工具需要使用tool包装函数来生成，否则没有效果
import { HumanMessage, ToolMessage } from "@langchain/core/messages";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";
import {createAgent} from "langchain";
import {TavilySearch} from "@langchain/tavily";
import "dotenv/config";

// 加载环境变量
let tavilyKey=process.env.TAVILY_API_KEY
// console.log(tavilyKey)
// 2. 初始化 Tavily 搜索工具
const webSearch = new TavilySearch({
    apiKey: tavilyKey,
    maxResults: 2,
});

//  model 已经初始化
let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})


let agent = createAgent({
    model:model,
    tools:[webSearch]
})

// 3. 初始化消息列表
const messages = [
    new HumanMessage("2026年世界杯的主办国是哪个国家？"),
];

let resp =await agent.invoke({messages:messages})

console.log(resp)


//运行方式：  node --env-file=../.env .\06_agent_tool_tavily.js