
import { tool } from "@langchain/core/tools";
import { HumanMessage } from "@langchain/core/messages";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";

// 1. 定义股票查询工具
const getStockPrice = tool(
    async ({ company, timeframe }) => {
        // 模拟股票数据
        const mockData = {
            "苹果公司": {
                today: 185.20,
                week: 183.50,
                month: 180.75,
            },
            "微软公司": {
                today: 415.86,
                week: 412.30,
                month: 405.42,
            },
            "谷歌公司": {
                today: 15.42,
                week: 15.20,
                month: 14.85,
            },
        };

        if (company in mockData) {
            const price = mockData[company][timeframe];

            if (price === undefined) {
                return `${company} 未知时间范围: ${timeframe}`;
            }

            return `${company} ${timeframe}价格: ${price}美元`;
        }

        return `未找到股票代码 ${company} 的数据`;
    },
    {
        name: "get_stock_price",
        description: `获取指定公司的股票价格信息。
      company: 公司名称（如：苹果公司、微软公司、谷歌公司）
      timeframe: 时间范围（today-今日、week-本周、month-本月）`,
        schema: z.object({
            company: z.string().describe("公司名称"),
            timeframe: z
                .enum(["today", "week", "month"])
                .default("today")
                .describe("时间范围"),
        }),
    }
);

// 2. 定义新闻搜索工具
const searchNews = tool(
    async ({ company }) => {
        // 模拟新闻数据
        const mockNews = {
            "苹果公司": [
                "苹果发布新款iPhone，股价上涨3%",
                "苹果与欧盟达成反垄断和解协议",
                "苹果将在印度扩大生产规模",
            ],
            "微软公司": [
                "微软Azure云业务季度增长超预期",
                "微软完成对Nuance的收购",
                "微软推出新一代AI助手Copilot",
            ],
            "谷歌公司": [
                "谷歌发布新AI模型，性能提升20%",
                "谷歌与OpenAI合作，开发新的AI助手",
                "谷歌在欧洲展开AI研究项目",
            ],
        };

        const newsList = mockNews[company] || [
            `未找到${company}的相关新闻`,
        ];

        return newsList.join("\n");
    },
    {
        name: "search_news",
        description: `搜索指定公司的财经新闻。
      company: 公司名称`,
        schema: z.object({
            company: z.string().describe("公司名称"),
        }),
    }
);

// 3. 初始化模型并绑定工具
// 假设 model 已经初始化
let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

const tools = [getStockPrice, searchNews];

const modelWithTools = model.bindTools(tools);

// 4. 初始化消息列表
const messageList = [];

const humanMessage = new HumanMessage({
    content: "苹果公司今天的股价是多少？最近有什么新闻？",
});

// 其他测试问题：
// const humanMessage = new HumanMessage({
//   content: "比较一下微软和苹果的股价",
// });
// const humanMessage = new HumanMessage({
//   content: "腾讯最近有什么重大新闻？",
// });
// const humanMessage = new HumanMessage({
//   content: "海水为什么是咸的？",
// });

messageList.push(humanMessage);

let response
// 5. 工具调用循环
while (true) {
    // 调用模型
    response = await modelWithTools.invoke(messageList);

    // 添加 AIMessage
    messageList.push(response);

    // 如果模型不需要调用工具，直接退出循环
    if (!response.tool_calls || response.tool_calls.length === 0) {
        console.log("没有工具调用，直接返回答案");
        break;
    }

    // 6. 根据模型返回的工具调用请求执行工具
    for (const toolCall of response.tool_calls) {

        if (toolCall.name === "get_stock_price") {
            const stockResult = await getStockPrice.invoke(
                toolCall.args
            );

            console.log("stock_result:", stockResult);

            // 添加 ToolMessage
            messageList.push({
                role: "tool",
                content: stockResult,
                tool_call_id: toolCall.id,
            });
        }

        if (toolCall.name === "search_news") {
            const newsResult = await searchNews.invoke(
                toolCall.args
            );

            console.log("news_result:", newsResult);

            // 添加 ToolMessage
            messageList.push({
                role: "tool",
                content: newsResult,
                tool_call_id: toolCall.id,
            });
        }
    }
}

// 7. 输出完整消息列表
console.log("=====================> messageList <=====================");

for (const msg of messageList) {
    console.log(msg.toString());
}

console.log("=====================> messageList <=====================");

// 8. 输出最终模型回答
console.log("final_response:");
console.log(response.content);
