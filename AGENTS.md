# 项目开发规则

## 目标

本项目采用土豆姐 Dune 思路的简化落地。代码库要让 Agent 在上下文有限时也能沿着唯一的正确路径工作。

## 目录职责

- `assistant/renderer/entrypoints` 只放用户可以打开的入口。
- `assistant/renderer/features` 按业务能力组织功能。对话、客户项目资产和产品目录各自拥有独立目录。
- `assistant/renderer/client` 是浏览器端状态的唯一拥有者。浏览器存储、当前标签、当前线程和渲染调度只能从这里进入。
- `assistant/shared` 只放多个边界都需要的稳定数据结构、产品资料和契约。产品目录的生成副本位于 `assistant/shared/catalog/catalog.cjs`。
- `assistant/host` 只放本机服务和外部模型访问。密钥只能由 Host 读取。
- `assistant/build` 只放生成交付物的代码。
- `assistant/checks` 只放可以重复执行的架构和交付检查。
- `原始材料` 是只读资料来源，不能在运行时直接修改。

## 依赖边界

- Renderer 不得引用 Node.js、文件系统、服务端模块或 DeepSeek 密钥。
- Host 不得引用 Renderer 代码。
- Feature 之间不得直接引用。跨功能共享内容放进 `shared`，跨功能操作通过 Client 的公共命令完成。
- 产品名称、价格和依据只能从产品目录读取，不能在其他功能内复制一份产品资料。
- `localStorage` 只能由 Client 持有，Feature 不得各自读写。
- 任何网络请求都必须经过 Host 契约。

## 架构名词

- Feature 是一个业务能力拥有的目录。
- Entrypoint 是用户可以打开的入口文件。
- Transcript card 是对话中由某个 Feature 拥有的一种记录卡片。
- Client 是浏览器端的持久状态和命令边界。
- Host 是本机服务和外部系统的类型化边界。

## 生成物保护

- `index.html`、`output/客户经理助手-H5/客户经理助手.html`、`catalog.cjs` 和输出目录中的 `server.cjs` 都是生成物。
- 不得直接手工修改生成物。修改必须回到源码和构建脚本。
- 当前已确认的 HTML 交付基线由 `assistant/checks/baseline.json` 固定。界面和交互未经明确确认不得改变。
- 旧版本 Demo 不得重新放回项目目录。

## 验证要求

- 每次结构变化都运行 `node assistant/checks/architecture.cjs`。
- 每次交付变化都运行 `bash assistant/verify.sh`。
- 运行时行为要从用户流程验证，不能只检查函数内部实现。
- 发现 Agent 重复犯错时，优先把问题变成目录边界、构建检查、静态检查或运行验证。只在规则文件里追加提醒不是完整修复。

## 当前范围

当前版本是纯 H5 Demo。数据默认保存在浏览器本地，服务端只提供本机 DeepSeek 辅助分析。账号、跨设备同步和生产数据库不属于当前版本。
