import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage,SystemMessage } from "langchain";
import { ChatMessagePromptTemplate } from "@langchain/core/prompts";
import { StructuredOutputParser } from "@langchain/core/output_parsers";

const llm = new ChatOpenAI({
  model: "lfm3:1.7b",
  apiKey: "ollama",
  streamUsage: false, // 是否开启流式返回，默认 false
  // maxTokens: 1000, // 最大Tokens
  // maxRetries: 6 , // 最大重试次数，
  // timeout: undefined, // 超时时间
  configuration: {
    baseURL: "http://localhost:11434/v1"
  }
})

// console.log(llm);
const aiMsg = await llm.invoke([
  {
    role: "system",
    content: "你是一个智能助手，你会根据用户的问题回答用户的问题，直接回答不知道.",
  },
  {
    role: "user",
    content: "世界上最高的山峰是哪座？"
  },
])
console.log(aiMsg)
console.log(aiMsg.content)

