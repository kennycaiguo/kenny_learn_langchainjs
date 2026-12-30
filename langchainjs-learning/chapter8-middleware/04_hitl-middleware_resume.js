
import "dotenv/config";

import { createAgent, humanInTheLoopMiddleware } from "langchain";
import { tool } from "@langchain/core/tools";
import { HumanMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
import { z } from "zod";
import { MemorySaver, Command } from "@langchain/langgraph";

// ==================== 1. 模型初始化 ====================

const model = new ChatOpenAI({
    // model: "lfm3:1.7b",
    model: "qwen3-vl:4b", //这里这个比较好
    apiKey: "ollama",
    configuration: {
        baseURL: process.env.OLLAMA_HOST_OPENAI,
    },
    temperature: 0,
});

// ==================== 2. 工具定义 ====================

// 天气查询工具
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
        description: "查询指定城市天气",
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

// 新闻查询工具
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

// 读取邮件工具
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

// 发送邮件工具
const send_email_tool = tool(
    async ({ recipient, subject, body }) => {
        console.log(">>> 真的执行发送邮件工具了");

        return `发送给 ${recipient} 的邮件标题是：${subject}，内容：${body}`;
    },
    {
        name: "send_email_tool",
        description: "发送邮件",
        schema: z.object({
            recipient: z.string().describe("收件人"),
            subject: z.string().describe("邮件标题"),
            body: z.string().describe("邮件内容"),
        }),
    }
);

// ==================== 3. 创建 Agent ====================

// 内存检查点
const checkpointer = new MemorySaver();

const agent = createAgent({
    model,

    tools: [
        get_weather,
        get_news,
        read_email_tool,
        send_email_tool,
    ],

    checkpointer,

    middleware: [
        humanInTheLoopMiddleware({
            interruptOn: {
                // 天气查询需要人工审批
                get_weather: true,

                // 新闻查询需要人工审批
                get_news: true,

                // 读取邮件不需要人工审批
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

// ==================== 4. 配置线程 ====================

const config = {
    configurable: {
        thread_id: "1",
    },
};

// ==================== 5. 第一次调用 Agent ====================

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
        }

        // ==================== 6. 获取中断信息 ====================

        let interrupts = response.__interrupt__ ?? [];

        console.log("\n========== interrupts ==========");

        console.dir(interrupts, {
            depth: null,
            colors: true,
        });

        if (interrupts.length === 0) {
            console.log("没有触发人工审批");
            return;
        }

        // 获取第一个中断请求
        const interruptRequest = interrupts[0];

        const actionRequests =
            interruptRequest.value.actionRequests;

        console.log("\n==== 逐个打印 interrupt 请求 ====");

        for (const actionRequest of actionRequests) {
            console.dir(actionRequest, {
                depth: null,
                colors: true,
            });
        }

        // ==================== 7. 定义人工审批决策 ====================

        // 修改天气查询参数
        const weatherDecision = {
            type: "edit",
            editedAction: {
                name: "get_weather",
                args: {
                    city: "中国广州市",
                    is_forcast: true,
                },
            },
        };

        // 批准新闻查询
        const newsDecision = {
            type: "approve",
        };

        // 批准发送邮件
        const sendEmailDecision = {
            type: "approve",
        };

        // ==================== 8. 根据工具名称生成审批决策 ====================

        const decisions = {
            decisions: [],
        };

        // 注意：决策顺序必须与 actionRequests 中的顺序一致
        for (const actionRequest of actionRequests) {
            console.log("正在处理审批:", actionRequest.name);

            switch (actionRequest.name) {
                case "get_weather":
                    decisions.decisions.push(weatherDecision);
                    break;

                case "get_news":
                    decisions.decisions.push(newsDecision);
                    break;

                case "send_email_tool":
                    decisions.decisions.push(sendEmailDecision);
                    break;

                default:
                    throw new Error(
                        `未处理的审批工具：${actionRequest.name}`
                    );
            }
        }

        console.log("\n========== 人工审批决策 ==========");

        console.dir(decisions, {
            depth: null,
            colors: true,
        });

        // ==================== 9. 恢复 Agent 执行 ====================

        if (interrupts.length > 0) {
            const resumedResponse = await agent.invoke(
                new Command({
                    resume: decisions,
                }),
                config
            );

            console.log("\n========== 恢复执行结果 ==========");

            for (const msg of resumedResponse.messages) {
                console.log("\n==============================");
                console.log("消息类型:", msg.type);
                console.log("消息内容:", msg.content);
            }

            // 检查是否还有新的中断
            if (resumedResponse.__interrupt__?.length) {
                console.log("仍有待处理的人工审批请求：");

                console.dir(resumedResponse.__interrupt__, {
                    depth: null,
                    colors: true,
                });
            }
        }

    } catch (error) {
        console.error("Agent 执行失败:", error);
    }
}

// ==================== 10. 启动程序 ====================

main();
