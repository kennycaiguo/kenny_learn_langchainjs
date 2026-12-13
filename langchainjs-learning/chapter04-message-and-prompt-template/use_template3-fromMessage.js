// 方式2，formatMessages方法，其实是一个静态方法不需要创建对象，不过也可以创建对象，需要使用构造函数创建对象，这种方法比较复杂，需要首先创建一个ChatPromptTemplateInput对象，
// 这个参数在python里面是没有的。
import {
    AIMessagePromptTemplate,
    ChatPromptTemplate,
    HumanMessagePromptTemplate,
    SystemMessagePromptTemplate
} from "@langchain/core/prompts";

const promptInput = {
    promptMessages: [
        SystemMessagePromptTemplate.fromTemplate("你是一个AI开发工程师. 你的名字是 {name}."),
        HumanMessagePromptTemplate.fromTemplate("你能开发哪些AI应用?"),
        AIMessagePromptTemplate.fromTemplate("我能开发很多AI应用, 比如聊天机器人, 图像识别, 自然语言处理等."),
        HumanMessagePromptTemplate.fromTemplate("{user_input}"),
    ],
    inputVariables: ["name", "user_input"],
};

let tpl = new ChatPromptTemplate(promptInput)

let prompt = await tpl.formatMessages({"name":"小谷AI", "user_input":"你能帮我做什么?"})

console.log(typeof prompt)
console.log(prompt)
console.log(prompt.length) //此时prompt是一个消息数组（python的列表）