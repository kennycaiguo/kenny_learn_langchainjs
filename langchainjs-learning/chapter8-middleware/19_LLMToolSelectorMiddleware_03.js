import {createAgent, HumanMessage, llmToolSelectorMiddleware} from "langchain";
import { tool } from "@langchain/core/tools";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";

// 初始化 model_in 和 model_out
let modelIn = new ChatOpenAI({
    model:"qwen3-vl:4b",
    apiKey:"ollama",
    configuration:{baseURL:process.env.OLLAMA_HOST_OPENAI}
})

let modelOut = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{baseURL:process.env.OLLAMA_HOST_OPENAI}
})



// 1. 定义工具
const getWeather = tool(
    async ({ city }) => {
        return `${city}今天天气晴朗`;
    },
    {
        name: "get_weather",
        description: "查询指定城市天气",
        schema: z.object({
            city: z.string().describe("城市名称"),
        }),
    }
);

const getNews = tool(
    async () => {
        return "今日国内新闻概要：中方三艘油轮过航霍尔木兹海峡";
    },
    {
        name: "get_news",
        description: "查询今日国内新闻概要",
        schema: z.object({}),
    }
);

const calculate = tool(
    async ({ num1, num2 }) => {
        return num1 + num2;
    },
    {
        name: "calculate",
        description: "执行数学计算",
        schema: z.object({
            num1: z.number().int().describe("第一个加数"),
            num2: z.number().int().describe("第二个加数"),
        }),
    }
);

const searchStock = tool(
    async ({ symbol }) => {
        return "该股票今天行情不错";
    },
    {
        name: "search_stock",
        description: "查询股票行情",
        schema: z.object({
            symbol: z.string().describe("股票代码"),
        }),
    }
);

// 2. 创建 Agent 并挂载工具筛选中间件
const agent = createAgent({
    model: modelOut,
    tools: [getWeather, getNews, calculate, searchStock],
    middleware: [
        llmToolSelectorMiddleware({
            model: modelIn,
            maxTools: 2, //这个参数和python不太一样，如果为就只能使用一个工具，python版本是1+alwaysInclude的一个是2个，这里需要注意
            alwaysInclude: ["get_weather"], //这里有一个，加上maxTools里面的一个，就可以使用2个工具
        }),
    ],
});

// 3. 调用 Agent 并打印消息
const response = await agent.invoke({
    messages: [new HumanMessage("北京今天天气如何？今日新闻概要")],
});

for (const msg of response.messages) {
    console.log(`[${msg.type}]:`, msg.content || msg.tool_calls);
}
