#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
export NODE_PATH="${NODE_PATH:-$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules}"
dest='output/客户经理助手-H5/验收'
mkdir -p "$dest"
node assistant/build.cjs
node assistant/build/leader.cjs
node assistant/build/live2d-lab.cjs
node assistant/checks/architecture.cjs
node --check leader-server.cjs
node --check assistant/server.cjs
node --test assistant/tests/flow.cjs > "$dest/离线测试.txt" 2>&1 || { cat "$dest/离线测试.txt"; exit 1; }
tail -n 8 "$dest/离线测试.txt"
node --test assistant/tests/voice-flow.cjs > "$dest/语音转文字测试.txt" 2>&1 || { cat "$dest/语音转文字测试.txt"; exit 1; }
tail -n 8 "$dest/语音转文字测试.txt"
leader_dest='output/联宝领导端/验收'
mkdir -p "$leader_dest"
NODE_PATH="${NODE_PATH}" node --test assistant/tests/leader-flow.cjs > "$leader_dest/离线测试.txt" 2>&1 || { cat "$leader_dest/离线测试.txt"; exit 1; }
tail -n 8 "$leader_dest/离线测试.txt"
node --test assistant/tests/customer-flow.cjs > "$leader_dest/客户数据联调.txt" 2>&1 || { cat "$leader_dest/客户数据联调.txt"; exit 1; }
tail -n 8 "$leader_dest/客户数据联调.txt"
if [ "${1:-}" = '--online' ]; then
 TEST_URL=http://127.0.0.1:4186/ node --test assistant/tests/flow.cjs > "$dest/本机服务测试.txt" 2>&1 || { cat "$dest/本机服务测试.txt"; exit 1; }
 tail -n 8 "$dest/本机服务测试.txt"
fi
