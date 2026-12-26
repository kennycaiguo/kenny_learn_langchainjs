//列表提取
import {ChatOpenAI} from "@langchain/openai";
import { z } from "zod";

let Preview = z.object({
    product:z.string(),
    rating: z.int().describe("评分 1-5") ,
    pros: z.array(z.string()).describe("优点列表"),
    cons: z.array(z.string()).describe("缺点列表")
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

let st_model = model.withStructuredOutput(Preview)

let res = await st_model.invoke("iPhone 17 很棒！摄像头强大，手感好。但是价格贵，没有充电器。4分。")
console.log(res)


