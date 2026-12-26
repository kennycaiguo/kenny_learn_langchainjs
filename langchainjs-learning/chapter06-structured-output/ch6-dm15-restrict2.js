
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";

// 定义 User 数据模型及校验规则
const Product = z.object({
    name: z.string().min(2, "姓名长度不能少于2个字符"),
    price: z.float32().min(0, "价格不能小于0"),
    stock: z.int().min(0,"库存不能小于0")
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

let resp = await st_model.invoke("华为mate 80 promax 价格是-7999，当前库存-100")
console.log(resp)

