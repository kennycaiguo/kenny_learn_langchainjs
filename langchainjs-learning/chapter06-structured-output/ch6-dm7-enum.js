//可选字段，在python中是typing.Optional,在js中是z.nullable()
import {ChatOpenAI} from "@langchain/openai";
import { z } from "zod";

// 定义优先级枚举
const Priority = z.enum(["低", "中", "高"]);

// 定义客户信息
const CustomerInfo = z.object({
    name: z.string().describe("客户姓名"),

    phone: z.string().describe("电话号码"),

    email: z.string()
        .nullable()
        .describe("邮箱"),

    issue: z.string().describe("问题描述"),

    urgency: Priority.describe("紧急程度"),
});


let model = new ChatOpenAI({
    // model:"lfm3:1.7b", //做结构化输出不好
    // model:"qwen3.5:9b", //这里千问的效果也不好
    model:"gemma4:12b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

let st_model = model.withStructuredOutput(CustomerInfo)

let conversation = `
客服: 您好，请问有什么可以帮助您？
客户: 我是王小明，电话 138-1234-5678，我的订单一直没发货，很着急！
客服: 好的，我帮您查一下`

let res = await st_model.invoke(`从以下客服对话中提取客户信息：\n${conversation}`)
console.log(res)


