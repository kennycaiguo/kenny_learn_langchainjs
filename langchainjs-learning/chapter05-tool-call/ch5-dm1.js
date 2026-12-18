
import { tool } from "@langchain/core/tools";
import { z } from "zod";

// 定义工具
const getWeather = tool(
    async ({ city }) => {
        // 你的实现
        return city + "晴天，温度 15°C";
    },
    {
        name: "get_weather",
        description: "获取指定城市的天气信息",
        schema: z.object({
            city: z.string().describe('城市名称，如"北京"、"上海"'),
        }),
    }
);

// 使用 invoke() 方法
const result = await getWeather.invoke({
    city: "北京",
});

console.log(result);
