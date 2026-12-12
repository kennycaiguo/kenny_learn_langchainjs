## 注意：在langchainjs中是不建议我们使用new直接实例化ChatPromptTemplate对象，建议使用上面的方法

在 LangChain.js 中，最常用 **`ChatPromptTemplate.fromMessages`** 静态方法来实例化 `ChatPromptTemplate` 对象，也可以通过 `fromTemplate` 快速创建单条消息模板。

以下是几种主流的实例化方式（基于 `@langchain/core/prompts`）：

### 1.使用 `fromMessages`（最推荐）

支持同时定义多条不同角色（`system`、`human`/`user`、`ai`/`assistant`）的消息，且支持嵌入历史对话占位符。

#### 写法 A：元组简写（最简洁）

直接传入 `[角色, 模板内容]` 的二维数组，变量使用单层大括号 `{variable}` 包裹：

typescript

```
import { ChatPromptTemplate } from "@langchain/core/prompts";

const prompt = ChatPromptTemplate.fromMessages([
  ["system", "你是一个专业的{role}，请用简洁的语言回答问题。"],
  ["human", "{user_input}"],
]);

// 调用示例
const formattedValue = await prompt.invoke({
  role: "前端工程师",
  user_input: "解释一下闭包",
});
```

 

#### 写法 B：传入具体的 MessagePromptTemplate 实例

当需要更精细的控制（例如指定特定的模板语法如 `mustache` 或 `jinja2`）时使用：

typescript

```
import {
  ChatPromptTemplate,
  SystemMessagePromptTemplate,
  HumanMessagePromptTemplate,
} from "@langchain/core/prompts";

const prompt = ChatPromptTemplate.fromMessages([
  SystemMessagePromptTemplate.fromTemplate("你是一个翻译助手，目标语言是{lang}。"),
  HumanMessagePromptTemplate.fromTemplate("{text}"),
]);
```

 

#### 写法 C：结合 `MessagesPlaceholder` 插入历史记录

在多轮对话（Chat History）或 Agent 场景中非常实用：

typescript

```
import {
  ChatPromptTemplate,
  MessagesPlaceholder,
} from "@langchain/core/prompts";
import { HumanMessage, AIMessage } from "@langchain/core/messages";

const prompt = ChatPromptTemplate.fromMessages([
  ["system", "你是一个乐于助人的 AI 助手。"],
  new MessagesPlaceholder("chat_history"), // 动态插入消息列表
  ["human", "{input}"],
]);

// 调用时传入消息对象数组
const res = await prompt.invoke({
  chat_history: [
    new HumanMessage("你好，我叫小明"),
    new AIMessage("你好小明！有什么我可以帮你的吗？"),
  ],
  input: "我刚才说我叫什么？",
});
```

 

*(注：在较新版本的 `@langchain/core` 中，也可以直接用元组 `["placeholder", "{chat_history}"]` 替代 `new MessagesPlaceholder("chat_history")`)*

### 2.使用 `fromTemplate`（单条消息快捷方式）

如果你只需要发送一条简单的用户（`human`）提示词，不需要配置 `system` 角色：

typescript

```
import { ChatPromptTemplate } from "@langchain/core/prompts";

const prompt = ChatPromptTemplate.fromTemplate(
  "请帮我为一家卖{product}的公司起三个有创意的名字。"
);
```

 

#### 常见注意事项

- **导入路径**：现代版本统一从 `@langchain/core/prompts` 导入，而不是旧版的 `langchain/prompts`。
- **大括号转义**：如果提示词中包含 JSON 格式等原生大括号（非变量），需要写成双大括号 `{{` 和 `}}` 进行转义，否则解析时会报错。

## 