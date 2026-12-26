//可选字段，在python中是typing.Optional,在js中是z.optional()
import {ChatOpenAI} from "@langchain/openai";
import { z } from "zod";

const Person = z.object({
    name: z.string().describe("姓名"),
    age: z.number().int().optional().describe("年龄"),
    occupation: z.string().describe("职业"),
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

let st_model = model.withStructuredOutput(Person)

let res = await st_model.invoke("张三是一名医生")
console.log(res) //{ name: '张三', occupation: '医生' }.因为年龄是可选的，所以没有的话就不会显示



