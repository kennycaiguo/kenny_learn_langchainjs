//文档信息提取
import {ChatOpenAI} from "@langchain/openai";
import { z } from "zod";

let Actor = z.object({
    name:z.string().describe("演员姓名"),
    role: z.string().describe("饰演的角色")
})

let Movie = z.object({
    title:z.string().describe("电影标题"),
    year:z.int().describe("上映年份"),
    director:z.string().describe("导演"),
    cast:z.array(Actor).describe("演员列表"),
    rating:z.float32().describe("评分")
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


let st_model = model.withStructuredOutput(Movie)

let res = await st_model.invoke("请介绍电影《盗梦空间》")
console.log(res)


