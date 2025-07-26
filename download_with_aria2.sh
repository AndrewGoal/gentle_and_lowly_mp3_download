#!/bin/bash

# 确保aria2c已安装
if ! command -v aria2c &> /dev/null; then
    echo "错误: aria2c 未安装，请先安装aria2"
    echo "在macOS上可以使用: brew install aria2"
    exit 1
fi

# 使用node脚本生成下载列表
node aria_download.js --only-list

# 如果你想直接使用aria2c命令，可以取消下面注释
aria2c --input-file="mp3_download_list.txt" --dir="gentle_and_lowly_mp3" --max-concurrent-downloads=3 --continue=true --max-connection-per-server=5 --min-split-size=1M --split=5 --check-certificate=false

# 验证所有文件是否都已经下载完成
node verify_downloads.js