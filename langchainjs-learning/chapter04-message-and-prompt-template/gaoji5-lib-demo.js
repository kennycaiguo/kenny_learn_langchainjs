import {PromptLibrary} from "./promptlib.js";

// 1. 翻译
const translatorPrompt = await PromptLibrary.TRANSLATOR.invoke({
    source_lang: "中文",
    target_lang: "英文",
    text: "人工智能正在改变我们的生活。"
});

console.log(translatorPrompt);

// 2. 代码审查
const codeReviewPrompt = await PromptLibrary.CODE_REVIEWER.invoke({
    language: "JavaScript",
    focus: "代码质量和性能",
    code: "function add(a, b) { return a + b; }"
});

console.log(codeReviewPrompt);

// 3. 内容摘要
const summaryPrompt = await PromptLibrary.SUMMARIZER.invoke({
    num: 3,
    content: "这里是一段需要总结的文章内容..."
});

console.log(summaryPrompt);

// 4. 导师
const tutorPrompt = await PromptLibrary.TUTOR.invoke({
    subject: "JavaScript",
    level: "初学者",
    question: "什么是 Promise？"
});

console.log(tutorPrompt);
