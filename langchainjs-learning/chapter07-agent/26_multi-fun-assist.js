//实战，多功能智能助手
import "dotenv/config";
import { tool } from "@langchain/core/tools";
import { createAgent } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { z } from "zod";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";


let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})


// ==================== 2. 工具定义 ====================

// ---------- 天气查询 ----------
const get_weather = tool(
    async ({ city }) => {
        const weatherDB = {
            北京: "多云，15-22℃，空气质量良，湿度 45%",
            上海: "晴天，18-25℃，空气质量优，湿度 60%",
            深圳: "小雨，22-28℃，空气质量优，湿度 75%",
            成都: "阴天，16-23℃，空气质量良，湿度 70%",
            杭州: "晴天，17-24℃，空气质量优，湿度 55%",
            广州: "多云，21-29℃，空气质量良，湿度 72%",
        };

        const result = weatherDB[city];

        if (result) {
            return `${city}：${result}`;
        }

        return `抱歉，暂不支持查询${city}的天气信息。当前支持：北京、上海、深圳、成都、杭州、广州`;
    },
    {
        name: "get_weather",
        description: "获取指定城市的天气信息，支持中国主要城市。",
        schema: z.object({
            city: z.string().describe("城市名称，如北京、上海、深圳"),
        }),
    }
);

// ---------- 数学计算 ----------
const calculator = tool(
    async ({ expression }) => {
        try {
            // 仅允许安全的数学表达式
            const safeFunctions = {
                sqrt: Math.sqrt,
                pow: Math.pow,
                abs: Math.abs,
                round: Math.round,
                sin: Math.sin,
                cos: Math.cos,
                tan: Math.tan,
                log: Math.log,
            };

            const safeExpression = expression.trim();

            // 只允许数字、运算符、括号、空格及指定函数名
            const identifiers = safeExpression.match(/[a-zA-Z_]\w*/g) || [];

            const allowedNames = [
                ...Object.keys(safeFunctions),
                "pi",
                "e",
            ];

            if (
                identifiers.some((name) => !allowedNames.includes(name))
            ) {
                throw new Error("表达式包含不支持的函数或变量");
            }

            if (!/^[\d+\-*/().,\s_a-zA-Z]+$/.test(safeExpression)) {
                throw new Error("表达式包含非法字符");
            }

            const evaluator = new Function(
                ...Object.keys(safeFunctions),
                "pi",
                "e",
                `"use strict"; return (${safeExpression});`
            );

            const result = evaluator(
                ...Object.values(safeFunctions),
                Math.PI,
                Math.E
            );

            if (typeof result !== "number" || !Number.isFinite(result)) {
                throw new Error("计算结果不是有效数字");
            }

            return `${expression} = ${result}`;
        } catch (error) {
            return `计算出错：${error.message}\n提示：请检查表达式格式，支持 sqrt、abs、pow、round、sin、cos、tan、log、pi、e`;
        }
    },
    {
        name: "calculator",
        description: "执行数学计算，支持加减乘除、幂运算和常用数学函数。",
        schema: z.object({
            expression: z.string().describe("数学表达式，例如 2 + 3 * 4 或 sqrt(16)"),
        }),
    }
);

// ---------- 时间查询 ----------
const get_time_info = tool(
    async ({ query_type = "current" }) => {
        const now = new Date();

        const formatDate = (date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");

            return `${year}年${month}月${day}日`;
        };

        switch (query_type) {
            case "current":
                return `当前时间：${formatDate(now)} ${now.toTimeString().slice(0, 8)}`;

            case "date":
                return `今天是：${formatDate(now)}`;

            case "tomorrow": {
                const tomorrow = new Date(now);
                tomorrow.setDate(tomorrow.getDate() + 1);
                return `明天是：${formatDate(tomorrow)}`;
            }

            case "yesterday": {
                const yesterday = new Date(now);
                yesterday.setDate(yesterday.getDate() - 1);
                return `昨天是：${formatDate(yesterday)}`;
            }

            case "weekday": {
                const weekdays = [
                    "星期日",
                    "星期一",
                    "星期二",
                    "星期三",
                    "星期四",
                    "星期五",
                    "星期六",
                ];

                return `今天是${weekdays[now.getDay()]}`;
            }

            default:
                return `不支持的查询类型：${query_type}。支持：current、date、tomorrow、yesterday、weekday`;
        }
    },
    {
        name: "get_time_info",
        description: "获取当前时间、今天日期、明天日期、昨天日期或星期几。",
        schema: z.object({
            query_type: z
                .enum(["current", "date", "tomorrow", "yesterday", "weekday"])
                .default("current")
                .describe("查询类型"),
        }),
    }
);

// ---------- 货币转换 ----------
const convert_currency = tool(
    async ({ amount, from_curr, to_curr }) => {
        const exchangeRates = {
            CNY: 1.0,
            USD: 0.14,
            EUR: 0.13,
            GBP: 0.11,
            JPY: 20.8,
            HKD: 1.09,
        };

        const currencyNames = {
            CNY: "人民币",
            USD: "美元",
            EUR: "欧元",
            GBP: "英镑",
            JPY: "日元",
            HKD: "港币",
        };

        from_curr = from_curr.toUpperCase();
        to_curr = to_curr.toUpperCase();

        if (!(from_curr in exchangeRates)) {
            return `不支持的源货币：${from_curr}。支持：CNY、USD、EUR、GBP、JPY、HKD`;
        }

        if (!(to_curr in exchangeRates)) {
            return `不支持的目标货币：${to_curr}。支持：CNY、USD、EUR、GBP、JPY、HKD`;
        }

        const cnyAmount = amount / exchangeRates[from_curr];
        const resultAmount = cnyAmount * exchangeRates[to_curr];

        return `${amount} ${currencyNames[from_curr]}（${from_curr}）= ${resultAmount.toFixed(2)} ${currencyNames[to_curr]}（${to_curr}）`;
    },
    {
        name: "convert_currency",
        description: "根据内置汇率表进行货币转换，支持 CNY、USD、EUR、GBP、JPY、HKD。",
        schema: z.object({
            amount: z.number().describe("转换金额"),
            from_curr: z.string().describe("源货币代码"),
            to_curr: z.string().describe("目标货币代码"),
        }),
    }
);

// ---------- 信息搜索 ----------
const search_info = tool(
    async ({ keyword, category = "all" }) => {
        const products = {
            手机: "iPhone 15 (¥5999), 小米14 (¥3999), 华为Mate60 (¥6999)",
            笔记本: "MacBook Pro (¥12999), ThinkPad X1 (¥9999), 华为MateBook (¥7999)",
            耳机: "AirPods Pro (¥1999), Sony WH-1000XM5 (¥2499)",
        };

        const news = {
            AI: "1. GPT-5 即将发布  2. AI 芯片市场增长 30%  3. 新AI法规出台",
            科技: "1. 量子计算新突破  2. 6G 技术测试  3. 新能源汽车销量创新高",
        };

        const results = [];

        if (category === "product" || category === "all") {
            for (const [key, value] of Object.entries(products)) {
                if (key.includes(keyword)) {
                    results.push(`【产品】${key}：${value}`);
                }
            }
        }

        if (category === "news" || category === "all") {
            for (const [key, value] of Object.entries(news)) {
                if (key.includes(keyword) || value.includes(keyword)) {
                    results.push(`【新闻】${key} 相关：${value}`);
                }
            }
        }

        if (results.length > 0) {
            return results.join("\n");
        }

        return `未找到关于 '${keyword}' 的${category}信息`;
    },
    {
        name: "search_info",
        description: "搜索产品或新闻信息，支持 product、news、all 三种分类。",
        schema: z.object({
            keyword: z.string().describe("搜索关键词"),
            category: z
                .enum(["product", "news", "all"])
                .default("all")
                .describe("搜索分类"),
        }),
    }
);

// ==================== 3. SmartAssistant 类 ====================

class SmartAssistant {
    constructor() {
        // 初始化模型
        this.model = model;

        // 工具列表
        this.tools = [
            get_weather,
            calculator,
            get_time_info,
            convert_currency,
            search_info,
        ];

        // 系统提示词
        const systemPrompt = `
你是一个多功能智能助手，可以帮助用户：

🌤 查询天气：使用 get_weather 工具
🔢 数学计算：使用 calculator 工具
⏰ 时间查询：使用 get_time_info 工具
💱 货币转换：使用 convert_currency 工具
🔍 信息搜索：使用 search_info 工具

重要提示：
1. 仔细阅读用户问题，确定需要使用哪个工具。
2. 如果需要多个工具，按顺序调用。
3. 总是用友好、专业的语气回答。
4. 如果工具返回了数据，要用通俗易懂的语言解释给用户。
5. 如果无法完成任务，诚实地告诉用户原因。
6. 始终使用中文回答。
7. 内置天气、产品、新闻和汇率数据均为模拟数据，不要声称是实时数据。
`;

        // 创建 Agent
        this.agent = createAgent({
            model: this.model,
            tools: this.tools,
            systemPrompt,
        });

        // 对话历史
        this.messages = [];
    }

    // 对话接口
    async chat(userInput) {
        // 添加用户消息
        this.messages.push({
            role: "user",
            content: userInput,
        });

        // 调用 Agent
        const result = await this.agent.invoke({
            messages: this.messages,
        });

        // 更新消息历史
        this.messages = result.messages;

        // 获取最后一条 AI 消息
        for (let i = this.messages.length - 1; i >= 0; i--) {
            const msg = this.messages[i];

            if (
                msg.type === "ai" &&
                typeof msg.content === "string" &&
                msg.content.length > 0
            ) {
                return msg.content;
            }
        }

        return "抱歉，我无法处理这个请求。";
    }

    // 重置对话历史
    reset() {
        this.messages = [];
    }
}

// ==================== 4. 主程序 ====================

async function main() {
    const assistant = new SmartAssistant();

    const rl = readline.createInterface({
        input,
        output,
    });

    console.log("=".repeat(40));
    console.log("🤖 多功能智能助手（LangChain.js）");
    console.log("=".repeat(40));

    console.log("\n我可以帮你：");
    console.log("  🌤 查询天气");
    console.log("  🔢 数学计算");
    console.log("  ⏰ 时间查询");
    console.log("  💱 货币转换");
    console.log("  🔍 信息搜索");

    console.log("\n输入 'quit' 退出，输入 'reset' 重置对话\n");

    // 演示对话
    const demos = [
        "北京今天天气怎么样？",
        "帮我算一下 (25 + 17) * 3",
        "现在几点了？",
        "100 美元等于多少人民币？",
    ];

    for (const demo of demos) {
        console.log(`👤 ${demo}`);

        const response = await assistant.chat(demo);

        console.log(`🤖 ${response}\n`);
    }

    // 重置对话
    assistant.reset();

    console.log("=".repeat(40));
    console.log("💬 进入交互模式");
    console.log("=".repeat(40));

    // 交互模式
    while (true) {
        const userInput = await rl.question("\n👤 你: ");

        if (userInput.toLowerCase() === "quit") {
            console.log("再见！👋");
            break;
        }

        if (userInput.toLowerCase() === "reset") {
            assistant.reset();
            console.log("✅ 对话已重置");
            continue;
        }

        if (!userInput.trim()) {
            continue;
        }

        try {
            const response = await assistant.chat(userInput);
            console.log(`🤖 助手: ${response}`);
        } catch (error) {
            console.error("❌ 调用失败：", error.message);
        }
    }

    rl.close();
}

// ==================== 5. 启动程序 ====================

main().catch(console.error);
