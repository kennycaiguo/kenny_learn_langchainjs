import { createAgent, tool } from "langchain";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";

let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

// 辅助休眠函数，替代 Python 的 time.sleep
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 1. 定义生成销售报告工具
const generateSalesReport = tool(
    async (_input, config) => {
        // JS 中通过第二个参数 config.writer 获取自定义流写入器
        config.writer?.({ type: "生成销售报告", message: "开始生成销售报告" });

        // 模拟数据处理
        for (let i = 1; i < 4; i++) {
            await sleep(500);
            config.writer?.({
                type: "生成销售报告",
                message: `生成销售报告进度百分比：${i * 25}%`,
            });
        }

        config.writer?.({ type: "生成销售报告", message: "报告生成完成" });

        return "销售报告：总收入150万元，同比增长12%";
    },
    {
        name: "generate_sales_report",
        description: "生成销售报告",
        schema: z.object({}), // 无入参时传入空对象 schema
    }
);

// 2. 定义生成库存报告工具
const generateInventoryReport = tool(
    async (_input, config) => {
        config.writer?.("开始库存分析...");
        await sleep(500);
        config.writer?.("检查当前库存量...");
        await sleep(500);
        config.writer?.("生成库存报告...");

        return "当前库存量为10000件，库存充足，无异常";
    },
    {
        name: "generate_inventory_report",
        description: "生成库存报告",
        schema: z.object({}),
    }
);

// 3. 创建报告生成 agent（假设 model 已提前初始化）
const reportingAgent = createAgent({
    model,
    tools: [generateSalesReport, generateInventoryReport],
});

// 4. 流式调用并接收 custom 自定义输出
const stream = await reportingAgent.stream(
    { messages: [{ role: "user", content: "生成销售报告和库存报告" }] },
    { streamMode: "custom" }
);

for await (const chunk of stream) {
    console.log(chunk);
    console.log("-".repeat(50));
}
