//列表提取
import {ChatOpenAI} from "@langchain/openai";
import { z } from "zod";

// 定义人物信息
const Person = z.object({
    name: z.string().describe("姓名"),
    age: z.number().int().describe("年龄"),
});

// 定义人物列表信息
const PersonList = z.object({
    people: z.array(Person).describe("人物列表"),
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

let st_model = model.withStructuredOutput(PersonList)

let res = await st_model.invoke("张三 30岁，李四 25岁")
console.log(res) //{ people: [ { name: '张三', age: 30 }, { name: '李四', age: 25 } ] }


