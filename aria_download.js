const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const url = 'https://bafuhuoban.com/gentle-and-lowly/';
const downloadDir = path.join(__dirname, 'gentle_and_lowly_mp3');

// 确保下载目录存在
if (!fs.existsSync(downloadDir)) {
  fs.mkdirSync(downloadDir, { recursive: true });
}

// 解析命令行参数
const args = process.argv.slice(2);
const onlyGenerateList = args.includes('--only-list') || args.includes('-l');

async function main() {
  try {
    // 获取网页内容
    console.log('正在获取网页内容...');
    const response = await axios.get(url);
    const html = response.data;

    // 提取所有 .mp3 链接
    const mp3Links = Array.from(html.matchAll(/https?:\/\/[^"'<>]+\.mp3/g)).map(m => m[0]);

    if (mp3Links.length === 0) {
      console.log('没有找到任何 mp3 链接');
      return;
    }

    console.log(`共找到 ${mp3Links.length} 个 mp3 文件`);
    
    // 创建aria2下载列表文件
    const downloadListPath = path.join(__dirname, 'mp3_download_list.txt');
    let downloadListContent = '';
    
    for (const link of mp3Links) {
      const fileName = path.basename(link.split('?')[0]); // 去掉 query 参数
      const outputPath = path.join(downloadDir, fileName);
      // 添加到下载列表，格式：URL\n  out=文件名
      downloadListContent += `${link}\n  out=${fileName}\n`;
    }
    
    fs.writeFileSync(downloadListPath, downloadListContent);
    console.log(`已创建下载列表文件: ${downloadListPath}`);
    
    // 根据参数决定是否执行下载
    if (onlyGenerateList) {
      console.log('\n仅生成下载列表，不执行下载。');
      console.log('如需下载，请运行: node aria_download.js');
    } else {
      // 使用aria2c进行下载
      console.log('\n开始使用aria2c下载文件...');
      const aria2Command = `aria2c --input-file="${downloadListPath}" --dir="${downloadDir}" --max-concurrent-downloads=3 --continue=true --max-connection-per-server=5 --min-split-size=1M --split=5 --check-certificate=false --console-log-level=notice`;
      
      console.log(`执行命令: ${aria2Command}`);
      execSync(aria2Command, { stdio: 'inherit' });
      
      // console.log('\n✅ 所有文件下载完成！');
      // 验证下载结果
      console.log('\n开始验证下载结果...');
      const verifyScript = path.join(__dirname, 'verify_downloads.js');
      execSync(`node ${verifyScript}`, { stdio: 'inherit' });

    }
  } catch (error) {
    console.error('发生错误:', error.message);
  }
}

main();