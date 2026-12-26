//文档信息提取
import {ChatOpenAI} from "@langchain/openai";
import { z } from "zod";

let Address = z.object({
    city:z.string(),
    district: z.string()
})

let Company = z.object({
    name:z.string().describe("公司名称"),
    address:Address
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


let st_model = model.withStructuredOutput(Company)

let res = await st_model.invoke(`阿里巴巴在杭州滨江区`)
console.log(res) //{ name: '阿里巴巴', address: { city: '杭州', district: '滨江区' } }


