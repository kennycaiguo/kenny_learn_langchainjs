## 1.首先，需要安装nodejs，请自行百度



## 2.创建一个文件夹，langchainjs-learning，如何用vscode打开并且用终端定位到这个文件夹里面

![image-20261207170733767](./note01-创建第一个langchainjs项目.assets/image-20261207170733767.png)

## 3.输入pnpm init -y,此时就会生成一个package.json,node相关项目的配置文件，我们确保type属性的值是module，允许模块化开发

![image-20261207174044668](./note01-创建第一个langchainjs项目.assets/image-20261207174044668.png)

## 4.安装langchainjs,在终端中输入下面的目录

```
npm install langchain @langchain/openai @langchain/core @langchain/ollama 

```



## 5.第一个langchainjs程序,利用ChatOpenAI接口连接ollama本地大模型

### demo1/firstapp.js

```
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


```



### 模型回复：

```
AIMessage {
  "id": "chatcmpl-ES6NRCLBF7BDBFPI63IA6NXXLN",
  "content": "世界上最高的山峰是珠穆朗玛峰（Mount Everest），位于中国和尼泊尔之间，海拔约 8,848 米。",
  "additional_kwargs": {},
  "response_metadata": {
    "tokenUsage": {
      "promptTokens": 43,
      "completionTokens": 245,
      "totalTokens": 288
    },
    "finish_reason": "stop",
    "normalized_finish_reason": "stop",
    "model_provider": "openai",
    "model_name": "lfm3:1.7b",
    "usage": {
      "prompt_tokens": 43,
      "prompt_tokens_details": {
        "cached_tokens": 0
      },
      "completion_tokens": 245,
      "total_tokens": 288
    },
    "system_fingerprint": "fp_ollama"
  },
  "tool_calls": [],
  "invalid_tool_calls": [],
  "usage_metadata": {
    "output_tokens": 245,
    "input_tokens": 43,
    "total_tokens": 288,
    "input_token_details": {
      "cache_read": 0
    },
    "output_token_details": {}
  }
}
世界上最高的山峰是珠穆朗玛峰（Mount Everest），位于中国和尼泊尔之间，海拔约 8,848 米。
```





