const fs = require('fs');
const path = require('path');

const downloadListPath = path.join(__dirname, 'mp3_download_list.txt');
const downloadDir = path.join(__dirname, 'gentle_and_lowly_mp3');

function main() {
  if (!fs.existsSync(downloadListPath)) {
    console.error('错误: 找不到 mp3_download_list.txt 文件');
    return;
  }

  if (!fs.existsSync(downloadDir)) {
    console.error('错误: 下载目录 gentle_and_lowly_mp3 不存在');
    return;
  }

  const downloadListContent = fs.readFileSync(downloadListPath, 'utf-8');
  const lines = downloadListContent.split('\n').filter(line => line.trim() !== '');
  const expectedFiles = lines
    .filter(line => line.startsWith('  out='))
    .map(line => line.replace('  out=', '').trim());

  const missingFiles = expectedFiles.filter(file => !fs.existsSync(path.join(downloadDir, file)));

  if (missingFiles.length === 0) {
    console.log('✅ 所有文件都已下载');
  } else {
    console.log('❌ 以下文件未下载:');
    missingFiles.forEach(file => console.log(`- ${file}`));

    process.exit(1)
  }
}

main();
