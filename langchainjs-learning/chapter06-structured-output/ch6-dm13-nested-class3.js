//文档信息提取
import {ChatOpenAI} from "@langchain/openai";
import { z } from "zod";

let Aspect = z.object({
    name:z.string().describe("维度名称，如：质量、价格、服务"),
    score:z.int().describe("评分，1-5"),
    comment: z.string().describe("具体评价")
})

let ProductReview = z.object({
    overallSentiment:z.string().describe("整体情感：positive/negative/neutral"),
    overallScore:z.int().describe("综合评分，1-5"),
    aspects:z.array(Aspect).describe("各维度评价"),
    summary:z.string().describe("一句话总结")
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

let reviewText =`
这款笔记本电脑性能非常强大，运行大型软件毫无压力。
屏幕色彩鲜艳，看视频很舒服。
不过价格有点贵，而且风扇噪音较大。
客服态度很好，物流也快。
总体来说还是值得购买的。
`

let st_model = model.withStructuredOutput(ProductReview)

let res = await st_model.invoke(`分析以下产品评论：\\n${reviewText}`)
console.log(res)
console.log(`整体情感: ${res.overallSentiment}`)
console.log(`综合评分:${res.overallScore}`)
console.log(`\n各维度评价:`)
for(var asp of res.aspects){
    console.log(`- ${asp.name}: ${asp.score}/5 - ${asp.comment}`)
}

console.log(`\\n总结: ${res.summary}`)

