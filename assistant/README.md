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

## 语音转文字

- 对话输入框右侧的麦克风按钮会在浏览器端录制单声道音频，并编码为 16 kHz WAV。
- 浏览器只请求同源 Host 的 `/api/transcribe`，不会接触语音服务密钥。
- Host 使用基礼律师项目同样采用的 DashScope 兼容接口和 `qwen3-asr-flash` 模型。
- 可通过环境变量 `DASHSCOPE_API_KEY` 配置，或放入 `~/.config/dev-private/ds-glm.env`。未配置时页面会明确提示语音服务暂未配置，普通文字对话不受影响。

## 对话附件

- 对话输入框左侧的加号提供照片、拍照和文件入口，附件会先显示在输入框上方，再随下一条消息发送。
- 文件上传沿用基礼律师项目的 Host 侧校验思路，当前支持常见 raster 图片、PDF、TXT 和 Markdown。
- 图片限制 5 MB，文档限制 20 MB。Host 会校验文件扩展名和文件头，并把上传文件保存在本机用户缓存目录。
- TXT 和 Markdown 会提取文字并作为本轮分析上下文，图片和 PDF 会保留为附件记录，当前 DeepSeek 分析契约不读取图片像素。

## 独立领导端

领导端入口位于 `renderer/entrypoints/leader/shell.html`，共享模拟经营数据位于 `shared/leadership/leader-data.js`。构建和启动方式如下。

```bash
npm ci
node leader-server.cjs
```

默认预览地址为 `http://127.0.0.1:4190/`。从「网格进度」进入地图。地图使用 MapLibre GL JS，经本机 Host 加载 OpenFreeMap 的郑州矢量底图，无需 API Key。点击「3D 建筑」进入倾斜视角，建筑覆盖取决于底图数据。底图样式加载失败时可继续使用「仅网格」视图。三个网格是带经纬度的模拟业务边界。

领导端「客户数据」由客户经理端本机 Host 提供。构建 H5 后，在另一个终端启动客户经理端，再通过原来的 `http://127.0.0.1:4186/` 打开 H5，以同步当前浏览器中已有的客户档案。

```bash
node assistant/build.cjs
node assistant/server.cjs
```

本机共享客户档案保存在 `output/.linbao-local/customers.json`。客户经理端的本地缓存用于旧资料迁移及服务暂不可用时重试。自定义 H5 端口时，启动领导端时设置 `ASSISTANT_PORT` 为相同端口。
