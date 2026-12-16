
import http from "node:http";

// 创建 HTTP 请求处理器
const server = http.createServer((req, res) => {

    if (req.method === "POST") {

        let rawBody = "";

        // 接收请求数据
        req.on("data", (chunk) => {
            rawBody += chunk.toString("utf-8");
        });

        // 请求数据接收完成
        req.on("end", () => {

            console.log("\n" + "=".repeat(100));

            let jsonBody = null;

            try {
                jsonBody = JSON.parse(rawBody);

                console.log("[JSON BODY]");
                console.log(JSON.stringify(jsonBody, null, 2));

            } catch (e) {
                console.log("[JSON PARSE ERROR]");
                console.log(e);
            }

            // 获取工具函数名称
            const functionName =
                jsonBody?.tools?.[0]?.function?.name ?? "unknown";

            // 固定返回一个普通 JSON 对象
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
                                        name: functionName,
                                        arguments: JSON.stringify({
                                            title1: "盗梦空间",
                                            year2: 2010,
                                            director: "克里斯托弗·诺兰",
                                            rating: 9.3,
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

            console.log("\n" + "=".repeat(100));
            console.log("[RESPONSE]");
            console.log(JSON.stringify(response, null, 2));

            // 返回 JSON 响应
            const body = JSON.stringify(response);

            res.writeHead(200, {
                "Content-Type": "application/json; charset=utf-8",
                "Content-Length": Buffer.byteLength(body),
            });

            res.end(body);
        });

    } else {
        res.writeHead(405, {
            "Content-Type": "application/json; charset=utf-8",
        });

        res.end(JSON.stringify({
            error: "Method Not Allowed",
        }));
    }
});

// 启动 HTTP 服务
function main() {
    server.listen(8889, "127.0.0.1", () => {
        console.log(
            "Fake DeepSeek server running at http://127.0.0.1:8889"
        );
    });
}

main();
