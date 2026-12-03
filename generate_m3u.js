const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://yanjingbook.com';
const BOOK_URL = `${BASE_URL}/Gentle_and_Lowly`;
const OUTPUT_M3U = path.join(__dirname, 'gentle_and_lowly.m3u');

function toAbsoluteUrl(rawUrl) {
  return new URL(rawUrl, BASE_URL).href;
}

function normalizeTitle(rawTitle) {
  return rawTitle
    .replace(/♫/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^引\s+言$/, '引言');
}

async function fetchChapterAudio(chapterUrl) {
  const { data: html } = await axios.get(chapterUrl, {
    timeout: 20000,
    headers: { 'User-Agent': 'Mozilla/5.0' },
  });
  const $ = cheerio.load(html);
  const src = $('audio').first().attr('src');
  if (!src) {
    throw new Error(`未在页面中找到 <audio> 标签: ${chapterUrl}`);
  }
  return toAbsoluteUrl(src);
}

async function main() {
  console.log(`正在获取目录页: ${BOOK_URL}`);
  const { data: tocHtml } = await axios.get(BOOK_URL, {
    timeout: 20000,
    headers: { 'User-Agent': 'Mozilla/5.0' },
  });

  const $ = cheerio.load(tocHtml);
  const coverSrc = $('img.elib-mac-cover').attr('src');
  const coverUrl = coverSrc ? toAbsoluteUrl(coverSrc) : '';

  const chapters = [];
  $('#book-toc .elib-mac-toc-item a').each((_, el) => {
    const href = $(el).attr('href');
    const title = normalizeTitle($(el).text());
    if (href && title) {
      chapters.push({ title, pageUrl: toAbsoluteUrl(href) });
    }
  });

  if (chapters.length === 0) {
    throw new Error('未在目录页提取到任何章节链接');
  }

  console.log(`共找到 ${chapters.length} 篇章节，开始提取音频地址...`);
  const lines = ['#EXTM3U', '#PLAYLIST:《柔和谦卑》真人朗读'];

  for (let i = 0; i < chapters.length; i += 1) {
    const idx = String(i + 1).padStart(2, '0');
    const { title, pageUrl } = chapters[i];
    const audioUrl = await fetchChapterAudio(pageUrl);
    const attrs = [
      coverUrl ? `tvg-logo="${coverUrl}"` : '',
      'group-title="《柔和谦卑》"',
    ]
      .filter(Boolean)
      .join(' ');
    lines.push(`#EXTINF:-1 ${attrs},${idx} ${title}`);
    lines.push(audioUrl);
    console.log(`[${idx}/${chapters.length}] ${title} -> ${audioUrl}`);
  }

  fs.writeFileSync(OUTPUT_M3U, `${lines.join('\n')}\n`, 'utf8');
  console.log(`\n✅ 已生成 M3U 播放列表: ${OUTPUT_M3U}`);
}

main().catch((err) => {
  console.error('❌ 生成 M3U 失败:', err.message);
  process.exit(1);
});
