//文档信息提取
import {ChatOpenAI} from "@langchain/openai";
import { z } from "zod";

let Invoice = z.object({
    invoiceNumber:z.string().describe("发票号"),
    date: z.string().describe("日期") ,
    totalAmount: z.float32().describe("总金额"),
    items: z.array(z.string()).describe("商品")
})

let model = new ChatOpenAI({
    // model:"lfm3:1.7b", //做结构化输出不好
    // model:"qwen3.5:9b", //这里千问的效果也不好
    model:"gemma4:12b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

let invoiceTxt=`
发票号: INV-2024-001
日期: 2024-01-15
总金额: 1299.00
商品: MacBook Pro, AppleCare+
`

let st_model = model.withStructuredOutput(Invoice)

let res = await st_model.invoke(`提取发票学信息: ${invoiceTxt}`)
console.log(res)


