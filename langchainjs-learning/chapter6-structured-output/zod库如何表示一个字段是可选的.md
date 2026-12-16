在 [Zod](https://zod.org.cn/) 中，**字段默认就是必填的**，不需要专门写 `required()` 来声明。只要你定义了类型（比如 `z.string()`、`z.number()`），该字段在校验时就不能缺失（也不能为 `undefined`）。 [[1](https://juejin.cn/post/7496500888468127807), [2](https://blog.csdn.net/weixin_48497694/article/details/151076986)]

基本写法

ts

```
import { z } from "zod";

const userSchema = z.object({
  name: z.string(), // 默认必填
  age: z.number(),  // 默认必填
});
```

 

常见“必填”细节与避坑

- **字符串不能是空字符串 `""`**：`z.string()` 只要求是字符串，空字符串 `""` 也会通过。如果需要非空必填，加上 `.min(1)`（或 `.trim().min(1)`）：

  ts

  ```
  name: z.string().trim().min(1, "姓名不能为空"),
  ```

   

- **允许 `null` 但不能缺失或 `undefined`**：默认情况下 `null` 是不通过的；如果业务上允许传 `null` 但字段必须存在，用 `.nullable()`：

  ts

  ```
  middleName: z.string().nullable(),
  ```

   

- **之前标记了 `.optional()`，想变回必填**：如果从其他 schema 继承或组合而来，可以用 `.unwrap()` 去掉可选修饰（若同时有 `.nullable()`，注意调用顺序）：

  ts

  ```
  const optionalName = z.string().optional();
  const requiredName = optionalName.unwrap();
  ```

   

- **表单中复选框 / 布尔值必须为 `true`**：`z.boolean()` 允许 `false`，若要求必须勾选（如“同意协议”），可以用 `.refine()` 或 `z.literal(true)`：

  

  ts

  ```
  agree: z.literal(true, { errorMap: () => ({ message: "请先同意协议" }) }),
  ```

   