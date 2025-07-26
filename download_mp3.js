const axios = require('axios');
const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');  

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
      console.error(`写入文件错误: ${err.message}`); // 打印写入错误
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

    if (activeDownloads.size > 0) {
      try {
        await Promise.race(activeDownloads);
      } catch (error) {
        console.error('Promise.race 错误:', error.message);
      }
    } else {
      break; // 如果没有 activeDownloads，则退出循环
    }
  }

  try {
    await Promise.allSettled(Array.from(activeDownloads)); // 转换为数组
  } catch (error) {
    console.error('Promise.allSettled 错误:', error.message);
  }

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
      try {
        fs.mkdirSync(outputDir, { recursive: true });
      } catch (mkdirError) {
        console.error('创建目录失败:', mkdirError.message);
        return; // 如果创建目录失败，直接退出
      }
    }

    console.log('开始下载任务...'); // 添加开始下载任务的日志
    await downloadWithConcurrency(mp3Links, outputDir);
    console.log('下载任务完成！'); // 添加下载任务完成的日志

    // console.log('\n✅ 下载任务完成！');
  } catch (error) {
    console.error('发生错误:', error.stack || error.message);
  } finally {
    console.log('\n开始验证下载结果...');
    const verifyScript = path.join(__dirname, 'verify_downloads.js');
    execSync(`node ${verifyScript}`, { stdio: 'inherit' });
    console.log('验证完成。');
  }
}

main();
