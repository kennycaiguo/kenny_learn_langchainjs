
import "dotenv/config";
import { createAgent, humanInTheLoopMiddleware } from "langchain";
import { tool } from "@langchain/core/tools";
import { HumanMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
import { z } from "zod";

import { MemorySaver, Command } from "@langchain/langgraph";

// ==================== 1. 初始化模型 ====================

const model = new ChatOpenAI({
    model: "lfm3:1.7b",
    apiKey:"ollama",
    configuration: {
        baseURL: process.env.OLLAMA_HOST_OPENAI,
    },
    temperature: 0,
});

// ==================== 2. 定义工具 ====================

// ---------- 天气查询工具 ----------
const get_weather = tool(
    async ({ city, is_forcast = false }) => {
        let res = `${city}今天天气不错`;

        if (is_forcast) {
            res += "\n明天下雨";
        }

        return res;
    },
    {
        name: "get_weather",
        description: "查询指定城市天气，可以选择是否包含明日天气预报。",
        schema: z.object({
            city: z.string().describe("城市名称"),
            is_forcast: z
                .boolean()
                .optional()
                .default(false)
                .describe("是否包含明日天气预报"),
        }),
    }
);

// ---------- 新闻查询工具 ----------
const get_news = tool(
    async () => {
        return "中方三艘油轮通过霍尔木兹海峡";
    },
    {
        name: "get_news",
        description: "查询当日新闻",
        schema: z.object({}),
    }
);

// ---------- 读取邮件工具 ----------
const read_email_tool = tool(
    async ({ email_id }) => {
        return `邮件ID：${email_id}\n是空的`;
    },
    {
        name: "read_email_tool",
        description: "通过邮件ID读取邮件内容",
        schema: z.object({
            email_id: z.string().describe("邮件ID"),
        }),
    }
);

// ---------- 发送邮件工具 ----------
const send_email_tool = tool(
    async ({ recipient, subject, body }) => {
        console.log(">>> 真的执行发送邮件工具了");

        return `发送给 ${recipient} 的邮件标题是：${subject}，内容：${body}`;
    },
    {
        name: "send_email_tool",
        description: "向指定收件人发送邮件",
        schema: z.object({
            recipient: z.string().describe("收件人邮箱"),
            subject: z.string().describe("邮件标题"),
            body: z.string().describe("邮件内容"),
        }),
    }
);

// ==================== 3. 创建 Checkpointer ====================

// 对应 Python 的 InMemorySaver()
const checkpointer = new MemorySaver();

// ==================== 4. 创建 Agent ====================

const agent = createAgent({
    model,

    tools: [
        get_weather,
        get_news,
        read_email_tool,
        send_email_tool,
    ],

    // 保存 Agent 执行状态
    checkpointer,

    //在langchainjs中哪些中间件都是函数来的
    middleware: [
        humanInTheLoopMiddleware({
            interruptOn: {
                // 查询天气需要人工确认
                get_weather: true,

                // 查询新闻需要人工确认
                get_news: true,

                // 读取邮件不需要人工确认
                read_email_tool: false,

                // 发送邮件需要人工审批
                send_email_tool: {
                    allowedDecisions: ["approve", "reject"],
                    description: "发送邮件中断啦",
                },
            },

            descriptionPrefix: "中断啦",
        }),
    ],
});

// ==================== 5. 配置线程 ====================

const config = {
    configurable: {
        thread_id: "1",
    },
};

// ==================== 6. 第一次调用 Agent ====================

async function main() {
    try {
        const response = await agent.invoke(
            {
                messages: [
                    new HumanMessage(
                        "请帮我查询今天北京的天气，" +
                        "查询今日新闻，" +
                        "查看ID为 'sk2131421' 的邮件内容，" +
                        "向15641685664@qq.com发送邮件，" +
                        "标题是'哈哈哈'，内容是：'你好啊'，" +
                        "同时做这四件事"
                    ),
                ],
            },
            config
        );

        console.log("\n==== 第一次 invoke 返回 ====");

        console.log("\n========= 原始响应 =========");

        console.dir(response, {
            depth: null,
            colors: true,
        });

        console.log("\n========= 美化输出 =========");

        for (const msg of response.messages) {
            console.log("\n==============================");
            console.log("消息类型:", msg.type);
            console.log("消息内容:", msg.content);
            console.log("完整消息:");

            console.dir(msg, {
                depth: null,
                colors: true,
            });
        }

        // ==================== 7. 获取中断信息 ====================

        const interrupts = response.__interrupt__ ?? [];

        console.log("\n========== interrupts ==========");

        console.dir(interrupts, {
            depth: null,
            colors: true,
        });

        if (interrupts.length > 0) {
            // 获取第一个中断请求
            const interruptRequest = interrupts[0];

            // 获取需要人工审批的工具调用
            const actionRequests =
                interruptRequest.value.actionRequests;

            console.log("\n==== 逐个打印 interrupt 请求 ====");

            for (const actionRequest of actionRequests) {
                console.dir(actionRequest, {
                    depth: null,
                    colors: true,
                });
            }
        } else {
            console.log("本次没有触发人工中断");
        }

    } catch (error) {
        console.error("Agent 执行失败:", error);
    }
}

// ==================== 8. 启动程序 ====================

main();
