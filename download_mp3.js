const axios = require('axios');
const fs = require('fs');
const path = require('path');
const https = require('https');

// 创建一个 https agent，防止下载被中断
const httpsAgent = new https.Agent({ keepAlive: true });

const url = 'https://bafuhuoban.com/gentle-and-lowly/';

async function downloadFile(fileUrl, outputLocationPath) {
  const writer = fs.createWriteStream(outputLocationPath);

  const response = await axios({
    method: 'get',
    url: fileUrl,
    responseType: 'stream',
    httpsAgent,
  });

  response.data.pipe(writer);

  return new Promise((resolve, reject) => {
    writer.on('finish', resolve);
    writer.on('error', reject);
  });
}

async function main() {
  try {
    const response = await axios.get(url);
    const html = response.data;

    // 提取所有 .mp3 链接
    const mp3Links = Array.from(html.matchAll(/https?:\/\/[^"'<>]+\.mp3/g)).map(m => m[0]);

    if (mp3Links.length === 0) {
      console.log('没有找到任何 mp3 链接');
      return;
    }

    console.log(`共找到 ${mp3Links.length} 个 mp3 文件，开始下载...\n`);

    for (const link of mp3Links) {
      const fileName = path.basename(link.split('?')[0]); // 去掉 query 参数
      const outputPath = path.join(__dirname, fileName);
      console.log(`正在下载: ${fileName}`);
      await downloadFile(link, outputPath);
    }

    console.log('\n✅ 所有文件下载完成！');
  } catch (error) {
    console.error('发生错误:', error.message);
  }
}

main();
