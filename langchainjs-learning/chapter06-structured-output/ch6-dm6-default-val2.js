//可选字段，在python中是typing.Optional,在js中是z.nullable()
import {ChatOpenAI} from "@langchain/openai";
import { z } from "zod";

const Config = z.object({
    // timeout: z.number().nullable().default(30).describe("超时时间"),
    timeout: z.number().nullable().describe("超时时间"),
    retry: z.boolean().default(false).describe("是否支持重试"),
    max_attempts: z.number().int().default(6).describe("最大重试次数"),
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

let st_model = model.withStructuredOutput(Config)

let res = await st_model.invoke("配置要求：支持重试,最多重试5次")
console.log(res) //



