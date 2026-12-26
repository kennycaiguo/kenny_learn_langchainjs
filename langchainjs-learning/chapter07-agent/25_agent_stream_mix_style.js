import {ChatOpenAI} from "@langchain/openai";
import {tool} from "@langchain/core/tools";
import {z} from "zod";
import {createAgent} from "langchain";


let model = new ChatOpenAI({
    model:"lfm3:1.7b",
    apiKey:"ollama",
    configuration:{
        baseURL:process.env.OLLAMA_HOST_OPENAI
    }
})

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

let chekOrderHistory = tool(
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

let getCurrentPromotion = tool(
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

let agent = createAgent({
    model,
    tools:[queryCustomerData,chekOrderHistory,getCurrentPromotion]
})

// 5. 流式调用 Agent
const stream = await agent.stream(
    {
        messages: [
            {
                role: "user",
                content: "查询客户ID为 CUST123456 的个人信息、历史订单和可用优惠",
            },
        ],
    },
    {
        streamMode: ["tasks","updates"],
    }
);

// 6. 遍历流式结果
for await (const chunk of stream) {
    console.dir(chunk, { depth: null });
    console.log("-".repeat(50));
}

