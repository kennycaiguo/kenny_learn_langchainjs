
import { createAgent } from "langchain";
import {tool} from "@langchain/core/tools";
import {z} from "zod";
import {ChatOpenAI} from "@langchain/openai";
import {MemorySaver} from "@langchain/langgraph";


let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

// 其他工具代码同上，保持不变
let queryCustomerData = tool(
    async ({customerId}) =>{
        return {name:"张三",level:"VIP",joinDate:"2023-01-15"}
    },{
        name: "query_customer_data",
        description: `查询客户基本信息。根据客户ID查询客户姓名、等级、加入日期等信息。`,
        schema: z.object({
            customer_id: z.string().describe("客户ID，用于唯一标识客户"),
        }),
    }
)

let checkOrderHistory = tool(
    async ({customerId}) =>{
        return {totalOrders: 15,totalSpent: 25800.00}
    },{
        name: "check_order_history",
        description: `查询客户订单历史。根据客户ID查询总订单数、总花费等信息。`,
        schema: z.object({
            customer_id: z.string().describe("客户ID，用于唯一标识客户"),
        }),
    }
)

let getCurrentPromotions = tool(
    async () =>{
        return {
            promotions: ["老用户优惠", "会员专属折扣"],
            validUntil: "2027-01-31"
        }
    },
    {
        name: "get_current_promotions",
        description: `获取当前可用促销活动。查询当前促销活动名称和有效日期。`,
        schema: z.object({}),
    }
)

// 1. 创建内存检查点存储
const checkPointer = new MemorySaver();

// 2. 创建 Agent
const customerServiceAgent = createAgent({
    model: model,
    tools: [
        queryCustomerData,
        checkOrderHistory,
        getCurrentPromotions,
    ],
    checkPointer: checkPointer, // 启用检查点
});

// 3. 创建唯一的会话 ID
const config = {
    configurable: {
        thread_id: "session01",
    },
};

// 4. 调用 Agent
let checkpointCount = 0;

// 使用 stream 进行流式监控
const stream = await customerServiceAgent.stream(
    {
        messages: [
            {
                role: "user",
                content: "查询客户ID为 CUST123456 的完整信息和可用优惠",
            },
        ],
    },
    {
        ...config,
        streamMode: "updates",
    }
);

// 5. 遍历流式结果
for await (const chunk of stream) {
    checkpointCount++;

    console.log(`检查点 #${checkpointCount}`);
    console.dir(chunk, { depth: null });
    console.log("-".repeat(50));
}
