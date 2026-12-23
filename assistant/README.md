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

## 联宝产品中心

- `renderer/entrypoints/h5/linbao-logo.svg` 是品牌 Logo 源文件，构建时内联到 H5 页面。
- `renderer/features/product-catalog/catalog.js` 是产品名称、场景、限制、追问信息和资料依据的唯一前台目录。
- `shared/catalog/catalog.cjs` 和 H5 输出目录中的 `catalog.cjs` 由构建脚本生成，不能直接手改。
- Host 会把目录中的适用场景、限制和核对项提供给模型，模型只能返回目录中存在的产品 ID。

## 独立领导端

领导端入口位于 `renderer/entrypoints/leader/shell.html`，共享模拟经营数据位于 `shared/leadership/leader-data.js`。构建和启动方式如下。

```bash
node leader-server.cjs
```

默认预览地址为 `http://127.0.0.1:4190/`。它与客户经理 H5 使用独立入口、独立导航和独立浏览器状态。
