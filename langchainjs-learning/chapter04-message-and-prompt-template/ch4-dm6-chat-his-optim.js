//这个例子用来学习对话历史优化
import "dotenv/config"
import {ChatOpenAI} from "@langchain/openai";
import {HumanMessage, SystemMessage} from "langchain";


//优化对话历史的函数,只保留最近n轮对话的历史
/**
 * 保留最近的 N 轮对话
 *
 * @param {Array} messages 对话消息数组
 * @param {number} maxPairs 保留的对话轮数（每轮 = user + assistant）
 * @returns {Array} system 消息 + 最近的对话消息
 */
function keepRecentMessages(messages, maxPairs = 3) {
    // 分离 system 和对话消息
    const systemMsgs = messages.filter(m => m.role === "system");
    const conversationMsgs = messages.filter(m => m.role !== "system");

    // 只保留最近的 N 轮对话
    const recentMsgs = conversationMsgs.slice(-(maxPairs * 2));

    // 返回：system 消息 + 最近对话
    return [...systemMsgs, ...recentMsgs];
}


// 实例化模型
let llm = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

let msgs = [
    {role: "system", content: "你是 Python 导师"}
]

//第 1 轮
msgs.push({role:"user",content: "什么是列表？用一句解释"})
let r1 = await llm.invoke(msgs)
//保存模型的回复
msgs.push({role:"assistant",content: r1.content})

//第2轮
msgs.push({role:"user",content: "列表和元组有什么区别？用一句解释"})
let r2 = await llm.invoke(msgs)
////保存模型的回复
msgs.push({role: "assistant",content: r2.content})

//第3轮
msgs.push({role:"user",content: "什么是字典呢？用一句解释"})
let r3 = await llm.invoke(msgs)
//保存模型的回复
msgs.push({role: "assistant",content: r3.content})

console.log(`原始消息数${msgs.length}`)

// 优化：只保留最近 2 轮
let optMsgs = keepRecentMessages(msgs,2)
console.log(`优化后的消息数${optMsgs.length}`)
console.log("保留的内容: system + 最近2轮对话")

// 添加新的用户问题
optMsgs.push({role:"user",content:"我第一个问题问的是什么？"})
let resp = await llm.invoke(optMsgs)
console.log(resp.content)





