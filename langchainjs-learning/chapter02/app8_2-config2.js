//正确的配置方法
import { initChatModel } from "langchain/chat_models/universal";

// 创建支持动态配置的模型
const model = await initChatModel(
    "lfm3:1.7b", {
    modelProvider: "ollama",
    apiKey: "ollama",

    configuration: {
        baseURL: "http://localhost:11434/v1"
    },

    // 指定允许运行时修改的参数
    configurableFields: [
        "model",
        "temperature"
    ],

    temperature: 0.7
});

// 动态修改模型参数
const response = await model.invoke(
    "你好，请介绍一下自己",
    {
        // runName:"test",
        // tags:"study",
        // metadata:{userId:"123"},
        configurable: {
            model: "bzwear/gemma-prism:v2-q4",
            temperature: 0.2
        }
    }
);

console.log(response);