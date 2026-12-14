## langchainjs中不能直接把一个函数作为工具来调用，调用会失败比如下面这段代码会失败，得不到正确的效果

```
//直接使用函数作为工具，不推荐，没有效果，调用会失败
import {ChatOpenAI} from "@langchain/openai";
import {HumanMessage, ToolMessage} from "langchain";

function getWeather(city){
    return `${city}天气晴朗，万里无云`
}

let llm = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:"http://localhost:11434/v1"
    }
})

let t_model = llm.bindTools([getWeather])
let messages = [new HumanMessage("上海今天的天气如何？")]

let resp =await t_model.invoke(messages)
// 添加AIMessage
messages.push(resp)
let tool_calls = resp.tool_calls
for(var t_call of tool_calls){
    if(t_call["name"] === "getWeather"){
        // 拼接出ToolMessage实例
        let toolMsg = new ToolMessage({
            content:getWeather(t_call["args"]),
            tool_call_id:t_call["id"],
            name: t_call["name"]
        })

        messages.push(toolMsg)
    }
}

console.log("=====================> messages <=====================")
for (var msg of messages){
    console.log(msg)
}

console.log("=====================> messages <=====================")
let final_resp = await t_model.invoke(messages)
console.log(`final response:\n${final_resp}`)



```

### 模型输出：

```
=====================> messages <=====================
HumanMessage {
  "content": "上海今天的天气如何？",
  "additional_kwargs": {},
  "response_metadata": {}
}
AIMessage {
  "id": "chatcmpl-AGTP5YNNWA32YJUNUJOJOKUIQ3",
  "content": "",
  "additional_kwargs": {
    "tool_calls": [
      {
        "id": "call_wx3vo26m",
        "index": 0,
        "type": "function",
        "function": "[Object]"
      }
    ]
  },
  "response_metadata": {
    "tokenUsage": {
      "promptTokens": 41,
      "completionTokens": 545,
      "totalTokens": 586
    },
    "finish_reason": "tool_calls",
    "normalized_finish_reason": "tool_call",
    "model_provider": "openai",
    "model_name": "lfm3:1.7b",
    "usage": {
      "prompt_tokens": 41,
      "prompt_tokens_details": {
        "cached_tokens": 0
      },
      "completion_tokens": 545,
      "total_tokens": 586
    },
    "system_fingerprint": "fp_ollama"
  },
  "tool_calls": [
    {
      "name": "functions.get_current_weather",
      "args": {},
      "type": "tool_call",
      "id": "call_wx3vo26m"
    }
  ],
  "invalid_tool_calls": [],
  "usage_metadata": {
    "output_tokens": 545,
    "input_tokens": 41,
    "total_tokens": 586,
    "input_token_details": {
      "cache_read": 0
    },
    "output_token_details": {}
  }
}
=====================> messages <=====================
final response:

```

### 失败的原因是工具名称没有被正确识别出来

## 调用工具的正确做法是使用tool包装函数来生成工具,代码如下

```

//在langchainjs中，工具需要使用tool包装函数来生成，否则没有效果
import { HumanMessage, ToolMessage } from "@langchain/core/messages";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";

// 1. 定义天气工具
const getWeather = tool(
    async ({ city }) => {
        return `${city}天气晴朗`;
    },
    {
        name: "get_weather",
        description: "获取天气的工具",
        schema: z.object({
            city: z.string().describe("城市名称"),
        }),
    }
);

//  model 已经初始化
let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:"http://localhost:11434/v1"
    }
})

// 2. 将模型和工具绑定
const modelWithTools = model.bindTools([getWeather]);

// 3. 初始化消息列表
const messages = [
    new HumanMessage("今天北京天气如何"),
];

// 4. 模型生成工具调用请求
const response = await modelWithTools.invoke(messages);

// 5. 将 AIMessage 添加到消息列表
messages.push(response);

// 6. 获取工具调用请求
const toolCalls = response.tool_calls;

// 7. 执行工具调用
for (const toolCall of toolCalls) {
    if (toolCall.name === "get_weather") {
        // 执行工具
        const toolResponse = await getWeather.invoke(toolCall.args);

        // 创建 ToolMessage
        const toolMessage = new ToolMessage({
            content: toolResponse,
            tool_call_id: toolCall.id,
            name: toolCall.name,
        });

        // 添加工具响应消息
        messages.push(toolMessage);
    }
}

// 8. 打印消息列表
console.log("=====================> messages <=====================");

for (const msg of messages) {
    console.log(msg.toString());
}

console.log("=====================> messages <=====================");

// 9. 再次调用模型，获取最终回答
const finalResponse = await modelWithTools.invoke(messages);

console.log("final_response:");
console.log(finalResponse.content);

```

### 模型输出：

```
=====================> messages <=====================
[object HumanMessage]
[object AIMessage]
[object ToolMessage]
=====================> messages <=====================
final_response:
今天北京的天气是晴朗的。
```

## 扩展

在 [LangChain.js](https://github.com/langchain-ai/langchainjs) 中，把普通函数变成可被大模型调用的工具，核心是：**用 `tool()` 配合 `zod` 定义输入参数与描述**，再用 `.bindTools()` 绑定到支持工具调用的聊天模型上，最后执行模型返回的 `tool_calls` 并将 `ToolMessage` 回传给模型。 [[1](https://www.langchain.com.cn/docs/how_to/function_calling/), [2](https://zhuanlan.zhihu.com/p/716897331), [3](https://js.langchain.ac.cn/docs/how_to/custom_tools/), [4](https://js.langchain.ac.cn/docs/concepts/tool_calling/)]

1. 用 `tool()` 包装函数

使用 `@langchain/core/tools` 的 `tool` 函数和 `zod` 校验参数结构，并写清楚 `name` 和 `description`，方便模型决定何时调用。 [[1](https://juejin.cn/post/7509465760889487401), [2](https://js.langchain.ac.cn/docs/how_to/custom_tools/), [3](https://js.langchain.ac.cn/docs/concepts/tool_calling/)]

ts

```
import { z } from "zod";
import { tool } from "@langchain/core/tools";

const addTool = tool(
  async ({ a, b }) => {
    return String(a + b);
  },
  {
    name: "add",
    description: "计算两个数字的和",
    schema: z.object({
      a: z.number().describe("第一个数字"),
      b: z.number().describe("第二个数字"),
    }),
  }
);
```

 

2. 绑定工具到模型并处理调用

调用模型时，模型如果认为需要工具，会在返回消息的 `tool_calls` 里给出工具名和参数；执行后用 `ToolMessage` 把结果拼回消息历史再发给模型生成最终回复。 [[1](https://zhuanlan.zhihu.com/p/716897331), [2](https://www.langchain.com.cn/docs/how_to/function_calling/), [3](https://js.langchain.ac.cn/docs/concepts/tool_calling/)]

ts

```
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, ToolMessage } from "@langchain/core/messages";

const llm = new ChatOpenAI({ model: "gpt-4o-mini" });
const llmWithTools = llm.bindTools([addTool]);

const messages = [new HumanMessage("帮我算一下 18 + 24 等于多少")];
const aiMsg = await llmWithTools.invoke(messages);
messages.push(aiMsg);

if (aiMsg.tool_calls?.length) {
  for (const call of aiMsg.tool_calls) {
    if (call.name === "add") {
      const result = await addTool.invoke(call);
      messages.push(
        new ToolMessage({
          content: String(result),
          tool_call_id: call.id!,
        })
      );
    }
  }
  const finalMsg = await llmWithTools.invoke(messages);
  console.log(finalMsg.content);
}
```

 

3. 常见注意点

- **返回值最好是字符串或可序列化文本**：传进 `ToolMessage` 的 `content` 保持清晰文本，模型更容易稳定总结。 [[1](https://zhuanlan.zhihu.com/p/716897331)]
- **多轮调用与循环**：模型可能连续调用多个工具或分步调用，实际项目中通常用循环判断 `aiMsg.tool_calls.length > 0`，或直接交给 Agent / LangGraph 管理状态流转。 [[1](https://zhuanlan.zhihu.com/p/716897331), [2](https://blog.csdn.net/gitblog_00426/article/details/152202561)]
- **空 `tool_calls` 排查**：如果模型没有返回 `tool_calls`，先确认所用模型支持 Function Calling / Tool Calling，且工具描述与提示词没有冲突

