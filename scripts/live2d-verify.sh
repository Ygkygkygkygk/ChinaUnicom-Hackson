#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
node assistant/build/live2d-lab.cjs
test -s output/客户经理助手-H5/live2d-lab/index.html
test -s output/客户经理助手-H5/live2d-lab/vendor/l2d-widget.min.js
test -s output/客户经理助手-H5/live2d-lab/model/Mao.moc3
test -s output/客户经理助手-H5/live2d-lab/model/Mao.model3.json
echo 'Live2D 原型构建检查通过'
