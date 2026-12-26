
import {
    createAgent,
    MultipleStructuredOutputsError,
    StructuredOutputParsingError,
    toolStrategy,
    ToolStrategy
} from "langchain";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";


let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

// 1. 定义个人联系信息 Schema
const ContactInfo = z.object({
    name: z.string().describe("姓名"),
    email: z.string().describe("电子邮箱"),
});

// 2. 定义活动详情 Schema
const EventDetails = z.object({
    event_name: z.string().describe("活动名称"),
    date: z.string().describe("活动日期"),
});

// 3. 自定义错误处理函数
// 3. 自定义错误处理函数
function customErrorHandler(error) {
    const errorStr = error.message || String(error);
    console.log(`捕获到错误类型：${error.constructor.name}`);
    console.log(`错误详情：${errorStr}`);

    if (error instanceof StructuredOutputParsingError) {
        return "数据格式有误，请检查字段是否符合要求。";
    } else if (error instanceof MultipleStructuredOutputsError) {
        return "检测到多个响应，请选择最相关的一个进行返回。";
    } else {
        return `Error: ${errorStr}`;
    }
}

// 4. 创建 Agent
const agent = createAgent({
    model,
    responseFormat: toolStrategy(
        [ContactInfo, EventDetails],
        {
            toolMessageContent: "提取完成！",
            handleError: customErrorHandler,
        }
    ),
});

// 5. 调用 Agent
const result = await agent.invoke({
    messages: [
        {
            role: "user",
            content: `请提取以下文本中内容：姓名：张三，电子邮箱：zhang3@atguigu.com，活动名称：公司年会，活动日期：2026-07-15`,
        },
    ],
});

// 6. 输出结果
console.dir(result, { depth: null });
