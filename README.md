# 联通客户经理助手

面向客户经理的 H5 原型。第一版通过对话完成产品/解决方案推荐、客户资料整理和项目进度记录，数据默认保存在浏览器本地。

## 联宝三分钟演示

从恒达精工三个厂区的网络升级需求出发，看客户经理如何选产品、存档案，再看领导如何跟进项目、安排现场调研。

https://github.com/user-attachments/assets/82178285-d009-48d4-b3c5-9607a5838ad5

**00:00** 客户经理端 · 需求确认与方案推荐　｜　**02:10** 领导端 · 项目跟进与任务督办

## 目录

- `assistant/renderer`：H5 入口和业务功能源码
- `assistant/shared`：产品目录与 Host 契约
- `assistant/host`：本机服务和 DeepSeek 调用边界
- `assistant/build`：生成 H5 交付物
- `assistant/checks`：架构与基线检查
- `assistant/tests`：离线流程测试
- `AGENTS.md`：项目协作规则
- `.agents/`、`.claude/`：项目内 Agent 技能配置

## 本地运行

需要 Node.js。先生成交付文件，再启动离线服务：

```sh
node assistant/build.cjs
ASSISTANT_OFFLINE=1 node assistant/host/server.cjs
```

浏览器访问 `http://127.0.0.1:4186/`。也可以直接打开构建后的 `index.html` 做脱机查看。

## 验证

```sh
node assistant/checks/architecture.cjs
bash assistant/verify.sh
```

需要使用 DeepSeek 时，在启动服务前通过环境变量提供密钥。密钥不写入仓库：

```sh
DEEPSEEK_API_KEY='本机密钥' node assistant/host/server.cjs
```

## 协作约定

- 先修改 `assistant/renderer`、`assistant/shared` 或 `assistant/host` 中的源码，再运行构建。
- `index.html`、`output/`、`catalog.cjs` 和验收截图都是生成物，不手工修改，也不提交。
- 产品目录当前使用仓库内的演示数据。原始 PPT/XLSX 和本地工作材料不进入仓库，更新资费前需在本机准备授权的原始手册，再运行 `assistant/refresh_prices.py`。
- 不要提交 API 密钥、客户真实资料或未脱敏的对话内容。
