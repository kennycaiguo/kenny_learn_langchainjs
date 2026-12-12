
import { ChatOllama } from "@langchain/ollama";
import fs from "node:fs/promises";

// 1. 将本地图片转换为 Base64 Data URI
async function encodeImage(imgPath, imgType = "jpeg") {
    const imageBuffer = await fs.readFile(imgPath);

    const base64 = imageBuffer.toString("base64");

    return `data:image/${imgType};base64,${base64}`;
}

// 2. 将网络图片转换为 Base64 Data URI
async function encodeImageFromWeb(imgUrl, imgType = "jpeg") {
    const response = await fetch(imgUrl);

    if (!response.ok) {
        throw new Error(`图片获取失败：${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();

    const base64 = Buffer.from(arrayBuffer).toString("base64");

    return `data:image/${imgType};base64,${base64}`;
}

// 3. 初始化 Ollama 模型
const model = new ChatOllama({
    model: "qwen2.5vl:latest",
    temperature: 0
});

// 4. 图片识别
async function main() {
    // 识别本地图片 //ok 注意文件的相对路径，从不同路径运行node，写法不同
    // const imgPath = "chapter04-message-and-prompt-template/f1.jpg"; //从根目录运行node就这么写
    // const imgPath = "./f1.jpg"; //在当前文件夹运行node就这么写
    // const base64Img = await encodeImage(imgPath, "jpg");

    // // 识别网络图片 //ok
    const imgUrl =
        "https://m.media-amazon.com/images/I/917DlMVdioL._AC_SL1500_.jpg";

    const base64WebImg = await encodeImageFromWeb(imgUrl);

    // 5. 调用多模态模型
    const resp = await model.invoke([
        {
            role: "user",
            contentBlocks: [ //注意：这个参数在python是content_blocks,js是下划线转驼峰
                {
                    type: "text",
                    text: "这张图片里面有什么？"
                },
                {
                    type: "image_url",
                    image_url: base64WebImg
                    // image_url: base64Img,
                }
            ]
        }
    ]);

    // 6. 输出模型回复
    console.log(resp.content);
}

main().catch(console.error);
