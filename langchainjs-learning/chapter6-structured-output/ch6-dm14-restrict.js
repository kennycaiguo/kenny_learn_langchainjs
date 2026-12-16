
import { z } from "zod";

// 定义 User 数据模型及校验规则
const User = z.object({
    name: z.string()
        .min(2, "姓名长度不能少于2个字符")
        .max(20, "姓名长度不能超过20个字符"),

    age: z.number()
        .int()
        .min(0, "年龄不能小于0")
        .max(150, "年龄不能超过150"),

    email: z.string()
        .email("邮箱格式不正确"),
});

// 有效数据
console.log("\n有效数据:");

try {
    const user = User.parse({
        name: "张三",
        age: 30,
        email: "zhang@example.com",
    });

    console.log(`[OK] ${user.name}, ${user.age}, ${user.email}`);
} catch (e) {
    if (e instanceof z.ZodError) {
        console.log(`[FAIL] ${e.issues[0].message}`);
    }
}

// 无效数据（年龄超出范围）
console.log("\n无效数据（年龄超出范围）:");

try {
    const user = User.parse({
        name: "李四",
        age: 200,
        email: "li@example.com",
    });

    console.log("[OK]", user);
} catch (e) {
    if (e instanceof z.ZodError) {
        console.log(`[FAIL] 验证失败（符合预期）: ${e.issues[0].message}`);
    }
}
