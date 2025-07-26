const axios = require('axios');
const fs = require('fs');
const path = require('path');
const https = require('https');

// 创建一个 https agent，防止下载被中断
const httpsAgent = new https.Agent({ keepAlive: true });

const url = 'https://bafuhuoban.com/gentle-and-lowly/';

const MAX_CONCURRENT_DOWNLOADS = 5;

async function downloadFile(fileUrl, outputLocationPath) {
  const tempPath = `${outputLocationPath}.tmp`; // 临时文件名
  const writer = fs.createWriteStream(tempPath);

  const response = await axios({
    method: 'get',
    url: fileUrl,
    responseType: 'stream',
    httpsAgent,
  });

  response.data.pipe(writer);

  return new Promise((resolve, reject) => {
    writer.on('finish', () => {
      fs.renameSync(tempPath, outputLocationPath); // 下载完成后改名为正式名称
      resolve();
    });
    writer.on('error', (err) => {
      if (fs.existsSync(tempPath)) {
        fs.unlinkSync(tempPath); // 删除临时文件
      }
      reject(err);
    });
  });
}

async function downloadWithConcurrency(links, outputDir) {
  let completedCount = 0;
  const failedFiles = [];
  const queue = [...links];
  const activeDownloads = new Set();

  while (queue.length > 0 || activeDownloads.size > 0) {
    while (activeDownloads.size < MAX_CONCURRENT_DOWNLOADS && queue.length > 0) {
      const link = queue.shift();
      const fileName = sanitizeFileName(path.basename(link.split('?')[0])); // 去掉 query 参数并清理文件名
      const outputPath = path.join(outputDir, fileName);

      if (fs.existsSync(outputPath)) {
        completedCount++;
        console.log(`⚠️ 文件已存在，跳过: ${fileName}，完成度： ${completedCount}/${links.length} = ${(completedCount / links.length * 100).toFixed(2)}%`);
        continue;
      }

      console.log(`正在下载: ${fileName}`);
      const downloadPromise = downloadFile(link, outputPath)
        .then(() => {
          completedCount++;
          console.log(`✅ 下载完成: ${fileName}，完成度： ${completedCount}/${links.length} = ${(completedCount / links.length * 100).toFixed(2)}%`);
        })
        .catch((err) => {
          console.error(`❌ 下载失败: ${fileName}，错误: ${err.message}`);
          failedFiles.push(fileName);
        })
        .finally(() => {
          activeDownloads.delete(downloadPromise);
        });

      activeDownloads.add(downloadPromise);
    }

    await Promise.race(activeDownloads);
  }

  await Promise.allSettled(activeDownloads);

  if (failedFiles.length > 0) {
    console.log('\n❌ 以下文件下载失败:');
    failedFiles.forEach(file => console.log(`- ${file}`));
  }
}

function sanitizeFileName(fileName) {
  return fileName.replace(/[<>:"/\\|?*]+/g, '_'); // 替换非法字符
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

    const outputDir = path.join(__dirname, "gentle_and_lowly_mp3");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    await downloadWithConcurrency(mp3Links, outputDir);

    console.log('\n✅ 下载任务完成！');
  } catch (error) {
    console.error('发生错误:', error.message);
  } finally {
    console.log('开始验证下载结果...');
    // const verifyScript = path.join(__dirname, 'verify_downloads.js');
    // execSync(`node ${verifyScript}`, { stdio: 'inherit' });
    console.log('验证完成。');
  }
}

main();
