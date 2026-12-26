//可选字段，在python中是typing.Optional,在js中是z.nullable()
import {ChatOpenAI} from "@langchain/openai";
import { z } from "zod";

const Product = z.object({
    name: z.string().describe("产品名称"),
    price: z.float32().describe("价格"),
    description: z.string().nullable().describe("产品描述"),
    stock: z.int().default(100).describe("库存")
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

let st_model = model.withStructuredOutput(Product)

// let res = await st_model.invoke("iPhone 15 售价 5999 元，最新款智能手机，库存 50台")
// console.log(res) //{ name: 'iPhone 15', price: 5999, description: '最新款智能手机', stock: 50 }

let res2 = await st_model.invoke("MacBook Pro, 售价12999元")
console.log(res2)

