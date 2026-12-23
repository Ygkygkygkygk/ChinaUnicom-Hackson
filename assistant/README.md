# 客户经理助手项目架构

本项目采用面向 Agent 的 Dune 思路。目录表达运行位置和职责，构建脚本只走一条入口路径，架构检查把关键边界变成可重复执行的结果。

## 运行分区

- `renderer/entrypoints` 保存用户可以打开的入口。
- `renderer/features` 保存按业务能力归属的功能，每个功能有自己的清单。
- `renderer/client` 保存浏览器状态、本地记忆和事件调度。
- `shared` 保存跨功能共享的产品资料和 Host 契约。
- `host` 保存本机服务、模型调用和密钥边界。
- `build` 保存交付物生成逻辑。
- `checks` 保存确定性的架构和交付检查。

## 单一路径

H5 入口从 `renderer/entrypoints/h5/shell.html` 开始。构建脚本按固定顺序拼接功能源码，生成根目录入口和 H5 交付目录中的同一份页面。交付 HTML、产品目录和服务端文件都是生成物。

## 维护方式

修改功能时先在对应 Feature 目录中完成。需要跨功能共享时把数据结构或契约放到 `shared`，需要持久状态时通过 Client 统一管理，需要访问 DeepSeek 时通过 Host 边界处理。完成后运行 `node assistant/checks/architecture.cjs` 和 `bash assistant/verify.sh`。
