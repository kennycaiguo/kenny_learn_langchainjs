# kenny_learn_langchainjs
学习langchainjs

### 注意：

这里的代码里面的大模型一般都使用本地大模型，是用ollama来部署的。

ollama的下载地址：https://ollama.com/download

使用非常简单

下载大模型： 打开严格cmd窗口，输入ollama run 大模型名称，如： ollama run qwen3-vl:latest，第一次会下载，第二次直接调用大模型

查看已经部署的本地大模型： ollama list

删除大模型： ollama rm 大模型名称，如ollama rm qwen3-vl:latest

为了方便编程，我们可以把ollama的网址和端口保存到系统环境变量OLLAMA_HOST和OLLAMA_HOST_OPENAI中，然后使用baseUrl = os.eviron["OLLAMA_HOST_OPENAI"]的方式获取

### 比较完整的笔记和代码（python版本，可以学习慢慢改为js版本)：

https://github.com/kennycaiguo/atguigu-note
