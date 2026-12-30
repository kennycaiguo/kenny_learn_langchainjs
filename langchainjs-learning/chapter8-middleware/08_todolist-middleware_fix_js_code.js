
import dotenv from "dotenv";
import path from "node:path";
import fs from "node:fs/promises";
import { spawnSync } from "node:child_process";

import { createAgent, todoListMiddleware } from "langchain";
import { tool } from "@langchain/core/tools";
import { HumanMessage } from "@langchain/core/messages";
import { z } from "zod";
import {ChatOpenAI} from "@langchain/openai";

/**
 * 如果需要修改js代码，需要在todo_workspace里面新建一个package.json,内容如下
 *  {
 *   "name": "todo-workspace",
 *   "version": "1.0.0",
 *   "type": "module",
 *   "scripts": {
 *     "test": "node --test"
 *   }
 *  }
 */

// ==========================================
// 1. 加载环境变量
// ==========================================
dotenv.config({ override: true });

// ==========================================
// 2. 初始化模型
const model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})


// ==========================================
// 3. 定义工作区
// ==========================================
const WORKSPACE = path.resolve("../todo_workspace");

// 确保工作区存在
await fs.mkdir(WORKSPACE, { recursive: true });

// 文件路径安全检查
function resolveWorkspacePath(relativePath) {
    // 禁止绝对路径
    if (path.isAbsolute(relativePath)) {
        throw new Error("只允许使用工作区内的相对路径");
    }

    const target = path.resolve(WORKSPACE, relativePath);
    const relative = path.relative(WORKSPACE, target);

    // 防止 ../ 路径穿越
    if (
        relative === ".." ||
        relative.startsWith(`..${path.sep}`) ||
        path.isAbsolute(relative)
    ) {
        throw new Error("只允许访问工作区内的文件和目录");
    }

    return target;
}

// ==========================================
// 4. 定义工具：列出目录
// ==========================================
const listFiles = tool(
    async ({ path: relativePath }) => {
        try {
            const target = resolveWorkspacePath(relativePath);

            const stat = await fs.stat(target);

            if (!stat.isDirectory()) {
                return `错误：不是目录: ${relativePath}`;
            }

            const entries = await fs.readdir(target, {
                withFileTypes: true,
            });

            if (entries.length === 0) {
                return `目录为空: ${relativePath}`;
            }

            // 目录优先，文件其次
            entries.sort((a, b) => {
                if (a.isDirectory() !== b.isDirectory()) {
                    return a.isDirectory() ? -1 : 1;
                }
                return a.name.toLowerCase().localeCompare(
                    b.name.toLowerCase()
                );
            });

            const lines = entries.map((item) => {
                const fullPath = path.join(target, item.name);
                const relative = path.relative(WORKSPACE, fullPath)
                    .split(path.sep)
                    .join("/");

                const kind = item.isDirectory() ? "[DIR]" : "[FILE]";

                return `${kind} ${relative}`;
            });

            return lines.join("\n");

        } catch (error) {
            return `错误：${error.message}`;
        }
    },
    {
        name: "list_files",
        description: "列出工作区指定目录下的文件和子目录。path 只能是相对路径，默认为当前目录。",
        schema: z.object({
            path: z.string().default(".").describe("工作区下的相对目录路径"),
        }),
    }
);

// ==========================================
// 5. 定义工具：读取文件
// ==========================================
const readFile = tool(
    async ({ path: relativePath }) => {
        try {
            const filePath = resolveWorkspacePath(relativePath);

            const stat = await fs.stat(filePath);

            if (!stat.isFile()) {
                return `错误：不是文件: ${relativePath}`;
            }

            return await fs.readFile(filePath, "utf-8");

        } catch (error) {
            return `错误：读取文件失败: ${error.message}`;
        }
    },
    {
        name: "read_file",
        description: "读取工作区中的文本文件内容。path 只能是相对路径。",
        schema: z.object({
            path: z.string().describe("工作区内的文件相对路径"),
        }),
    }
);

// ==========================================
// 6. 定义工具：写入文件
// ==========================================
const writeFile = tool(
    async ({ path: relativePath, content }) => {
        try {
            const filePath = resolveWorkspacePath(relativePath);

            // 自动创建父目录
            await fs.mkdir(path.dirname(filePath), {
                recursive: true,
            });

            await fs.writeFile(filePath, content, "utf-8");

            return `已写入文件: ${relativePath}`;

        } catch (error) {
            return `错误：写入文件失败: ${error.message}`;
        }
    },
    {
        name: "write_file",
        description: "写入工作区中的文本文件。path 只能是相对路径。",
        schema: z.object({
            path: z.string().describe("工作区内的文件相对路径"),
            content: z.string().describe("写入文件的内容"),
        }),
    }
);

// ==========================================
// 7. 定义工具：运行测试
// ==========================================
const runTests = tool(
    async () => {
        try {
            const result = spawnSync(
                process.execPath,
                ["--test", "test_my_add.js"],
                {
                    cwd: WORKSPACE,
                    encoding: "utf-8",
                    timeout: 20000,
                    windowsHide: true,
                }
            );

            if (result.error) {
                return `运行测试失败: ${result.error.message}`;
            }

            return (
                `returncode=${result.status}\n\n` +
                `STDOUT:\n${result.stdout || ""}\n\n` +
                `STDERR:\n${result.stderr || ""}`
            );

        } catch (error) {
            return `运行测试失败: ${error.message}`;
        }
    },
    {
        name: "run_tests",
        description: "在工作区运行 node --test test_my_add.js，返回测试结果。",
        schema: z.object({}),
    }
);

// ==========================================
// 8. 初始化 Agent
// ==========================================
const agent = createAgent({
    model,

    tools: [
        listFiles,
        readFile,
        writeFile,
        runTests,
    ],

    // 引入 Todo 列表中间件
    middleware: [
        todoListMiddleware(),
    ],

    systemPrompt: `
你是一个专业的 JavaScript 代码修复助手。

遇到多步骤任务时：

1. 首先使用 write_todos 制定待办事项。
2. 使用 list_files 查看工作区文件。
3. 使用 read_file 读取 my_add.js 和 test_my_add.js。
4. 分析代码，找出 my_add.js 中的问题。
5. 使用 write_file 修复 my_add.js。
6. 使用 run_tests 运行 JavaScript 测试。
7. 如果测试失败，继续分析并修复代码。
8. 直到所有测试通过。

注意：
- 所有文件操作必须在工作区目录下进行。
- 不允许修改工作区以外的文件。
- 优先修复 my_add.js，不要随意修改测试文件。
- 最后总结修改内容和测试结果。
`,
});

// ==========================================
// 9. 调用 Agent
// ==========================================
console.log("正在执行 Agent 任务...");

const finalState = await agent.invoke({
    messages: [
        new HumanMessage(
            "请测试并修复工作区下 my_add.py 文件中的代码"
        ),
    ],
});

// ==========================================
// 10. 输出最终结果
// ==========================================
console.log("\n========== Agent 执行结果 ==========");

for (const msg of finalState.messages) {
    console.log("\n消息类型:", msg.constructor.name);
    console.log("消息内容:", msg.content);
}

// ==========================================
// 11. 输出 Todo 清单
// ==========================================
console.log("\n========== Todo 清单 ==========");

console.log(
    JSON.stringify(finalState.todos, null, 2)
);
