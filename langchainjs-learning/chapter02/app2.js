import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "langchain";

let llm = new  ChatOpenAI(
    {
        model:"lfm3:1.7b",
        apiKey:"ollama",
        configuration:{
            baseURL:process.env.OLLAMA_HOST_OPENAI
        }
    }
)

/**
 * invoke方法非常灵活，支持三种形式的输入：文本输入、字典列表、消息对象列表。
 */

//方式1.字符串
// let resp = await llm.invoke("用一句话介绍你自己")
// console.log(resp.content);

//方式2,字典列表
// let resp = await llm.invoke(
//     [
//         {role:"system",content:"你是一位友好的ai助手"},
//         {role:"human",content:"请告诉我世界最高峰是什么?"} //这里python是"role":"user"

//     ]
// )

// console.log(resp.content);

//方式3,消息对象列表
let resp = await llm.invoke(
    [
        new SystemMessage("你是一位友好的ai助手"),
        new HumanMessage("请告诉我美国最长河流是什么?")
    ]
)

console.log(resp.content);
console.log(resp.response_metadata);

/**
 * 大模型调用的返回值是一个AIMessage类，
 * 有很多属性: 
 *          content,additional_kwargs,response_metadata(这里可以获取到token用量，模型提供商，模型名称等等，完成原因)，
 *          id,tool_calls列表（js里面是数组），invalid_tool_calls，usage_metadata(从这里获取token用量更加方便)
 */
