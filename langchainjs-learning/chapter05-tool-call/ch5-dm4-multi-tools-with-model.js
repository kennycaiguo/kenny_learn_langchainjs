
import { tool } from "@langchain/core/tools";
import { HumanMessage } from "@langchain/core/messages";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";
import {ToolMessage} from "langchain";

//实例化模型
let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})
// 1. 定义天气查询工具
const getWeather = tool(
    async ({ city }) => {
        return `${city}当天晴朗`;
    },
    {
        name: "get_weather",
        description: "获取当日天气",
        schema: z.object({
            city: z.string().describe("城市名称"),
        }),
    }
);

// 2. 定义新闻查询工具
const getNews = tool(
    async () => {
        return "近期，受全球储蓄芯片短缺等多重因素影响，多地回收商称废旧手机回收市场迎来“火热潮”，回收价格普遍上涨，旧手机成“香饽饽”。";
    },
    {
        name: "get_news",
        description: "获取当日新闻",
        schema: z.object({}),
    }
);

// 3. 将模型和工具绑定
const modelWithTools = model.bindTools([
    getWeather,
    getNews,
]);

// 4. 初始化消息列表
const messages = [
    new HumanMessage(
        "今天杭州天气如何？今天新闻是什么？别瞎编"
    ),
];

// 5. 调用模型
const response = await modelWithTools.invoke(messages);

// 6. 打印模型响应
console.log(response.content);
console.log("tool_calls:", response.tool_calls);

//调用工具然后塞给大模型
messages.push(response)
for(var toolCall of response.tool_calls){
    if(toolCall.name === 'get_weather'){
        let res = await getWeather.invoke(toolCall.args)
        let toolMsg = new ToolMessage({
            content:res,
            tool_call_id:toolCall.id,
            name:toolCall.name
        })
        messages.push(toolMsg)
    }
    else if(toolCall.name === 'get_news'){
        let res =await getNews.invoke(toolCall.args) //工具调用返回的是字符串
        let toolMsg = new ToolMessage({ //需要构造一个ToolMessage对象
            content:res,
            tool_call_id:toolCall.id,
            name:toolCall.name
        })
        messages.push(toolMsg) //把ToolMessage对象添加到消息列表
    } else{
        throw new Error("不存在的工具");
    }
}


let finalMsg = await model.invoke(messages)
messages.push(finalMsg)

for(var msg of messages){
    console.log(msg.content)
}