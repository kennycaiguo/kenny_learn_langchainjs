
/**
 * @Author: shkstart
 * @Desc: 虚拟的 DeepSeek 服务器端代码
 */

import http from "node:http";

// ==========================================
// 1. 创建 HTTP Server
// ==========================================
const server = http.createServer((req, res) => {

    // 只处理 POST 请求
    if (req.method !== "POST") {
        res.writeHead(405, {
            "Content-Type": "application/json; charset=utf-8",
        });

        res.end(JSON.stringify({
            error: "Method Not Allowed",
        }));

        return;
    }

    // ==========================================
    // 2. 接收请求数据
    // ==========================================
    let rawBody = "";

    req.setEncoding("utf8");

    req.on("data", (chunk) => {
        rawBody += chunk;
    });

    req.on("end", () => {

        console.log("\n" + "=".repeat(100));

        // ==========================================
        // 3. 解析 JSON
        // ==========================================
        let jsonBody = null;

        try {
            jsonBody = JSON.parse(rawBody);

            console.log("[JSON BODY]");

            console.log(
                JSON.stringify(jsonBody, null, 2)
            );

        } catch (error) {

            console.log("[JSON PARSE ERROR]");

            console.log(error);

            res.writeHead(400, {
                "Content-Type": "application/json; charset=utf-8",
            });

            res.end(JSON.stringify({
                error: "Invalid JSON",
            }));

            return;
        }

        // ==========================================
        // 4. 获取第一个工具名称
        // ==========================================
        const firstToolName =
            jsonBody?.tools?.[0]?.function?.name;

        const secondToolName =
            jsonBody?.tools?.[1]?.function?.name;

        if (!firstToolName || !secondToolName) {
            res.writeHead(400, {
                "Content-Type": "application/json; charset=utf-8",
            });

            res.end(JSON.stringify({
                error: "Request must contain at least two function tools",
            }));

            return;
        }

        // ==========================================
        // 5. 构造第一个 Tool Call
        // ==========================================
        const response = {
            id: "chatcmpl-test",

            object: "chat.completion",

            created: Math.floor(Date.now() / 1000),

            model: "any",

            choices: [
                {
                    index: 0,

                    message: {
                        role: "assistant",

                        content: "",

                        tool_calls: [
                            {
                                id: "call_1",

                                type: "function",

                                function: {
                                    name: firstToolName,

                                    arguments: JSON.stringify({
                                        name: "康师傅",
                                        email: "songhongkang@atguigu.cn",
                                        phone: "12345678912",
                                    }),
                                },
                            },
                        ],
                    },

                    finish_reason: "stop",
                },
            ],

            usage: {
                prompt_tokens: 1,
                completion_tokens: 1,
                total_tokens: 2,
            },
        };

        // ==========================================
        // 6. 构造第二个 Tool Call
        // ==========================================
        const appendVal = {
            id: "call_2",

            type: "function",

            function: {
                name: secondToolName,

                arguments: JSON.stringify({
                    event_name: "问数项目启动会",
                    date: "2026-03-27",
                }),
            },
        };

        // ==========================================
        // 7. 随机追加第二个 Tool Call
        // ==========================================
        // 等价于 Python:
        // random.randint(1, 10) > 2
        const randomNum = Math.floor(
            Math.random() * 10
        ) + 1;

        if (randomNum > 2) {
            response.choices[0].message.tool_calls.push(
                appendVal
            );
        }

        console.log("\n随机数:", randomNum);

        console.log(
            "是否追加第二个 Tool Call:",
            randomNum > 2
        );

        // ==========================================
        // 8. 打印响应
        // ==========================================
        console.log("\n" + "=".repeat(100));

        console.log("[RESPONSE]");

        console.log(
            JSON.stringify(response, null, 2)
        );

        // ==========================================
        // 9. 返回 JSON 响应
        // ==========================================
        const body = JSON.stringify(response);

        res.writeHead(200, {
            "Content-Type": "application/json; charset=utf-8",
            "Content-Length": Buffer.byteLength(body),
        });

        res.end(body);
    });

    req.on("error", (error) => {
        console.error("请求读取失败:", error);
    });
});

// ==========================================
// 10. 启动服务器
// ==========================================
function main() {

    server.listen(8889, "127.0.0.1", () => {

        console.log(
            "Fake DeepSeek server running at http://127.0.0.1:8889"
        );

    });

}

// ==========================================
// 11. 程序入口
// ==========================================
main();
