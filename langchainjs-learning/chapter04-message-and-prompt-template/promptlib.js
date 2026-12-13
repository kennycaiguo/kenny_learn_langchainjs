
import { ChatPromptTemplate } from "@langchain/core/prompts";

/**
 * 可复用的提示词模板库
 */
export class PromptLibrary {

    // 1. 翻译提示词模板
    static TRANSLATOR = ChatPromptTemplate.fromMessages([
        ["system", "你是专业翻译，精通{source_lang}和{target_lang}"],
        ["human", "翻译以下文本：\n{text}"]
    ]);

    // 2. 代码审查提示词模板
    static CODE_REVIEWER = ChatPromptTemplate.fromMessages([
        ["system", "你是{language}代码审查专家，重点关注{focus}"],
        ["human", "审查代码：\n```{language}\n{code}\n```"]
    ]);

    // 3. 内容摘要提示词模板
    static SUMMARIZER = ChatPromptTemplate.fromMessages([
        ["system", "你是内容摘要专家"],
        ["human", "将以下内容总结为{num}个要点：\n{content}"]
    ]);

    // 4. 导师提示词模板
    static TUTOR = ChatPromptTemplate.fromMessages([
        ["system", "你是{subject}导师，学生水平：{level}"],
        ["human", "{question}"]
    ]);
}
