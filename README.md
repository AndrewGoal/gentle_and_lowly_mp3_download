# 《柔和谦卑》有声书下载工具

这是一个用于下载[《柔和谦卑》](https://bafuhuoban.com/gentle-and-lowly/)(已失效，本项目爬虫脚本目标已不存在，仅剩下最精华的mp3音频如下，另外，可以访问[备用网站](https://yanjingbook.com/Gentle_and_Lowly)）有声书MP3文件的Node.js工具集。项目提供了多种下载方式，包括直接下载和使用aria2加速下载。

## 直接坐享其成

### 在线播放（M3U 播放列表）

可直接将以下任意一个 M3U 播放列表地址导入支持在线音频播放的播放器（如 VLC、PotPlayer、IINA、mpv 或网页播放器）：

- **GitHub 仓库托管 MP3 版**（指向本仓库 `mp3/` 目录下的 25 个 MP3 文件）：
  ```
  https://raw.githubusercontent.com/AndrewGoal/gentle_and_lowly_mp3_download/master/gentle_and_lowly_mp3.m3u
  ```
- **原站音频直链版**（指向 [yanjingbook.com](https://yanjingbook.com/Gentle_and_Lowly#book-toc) 的 MP3 音频地址）：
  ```
  https://raw.githubusercontent.com/AndrewGoal/gentle_and_lowly_mp3_download/master/gentle_and_lowly.m3u
  ```

两个播放列表均包含全书 25 篇真人朗读（推荐语、引言及第 1–23 章），无需本地下载即可在线连续播放。

### 一次下载所有 MP3 文件

https://github.com/AndrewGoal/gentle_and_lowly_mp3_download/raw/refs/heads/master/gentle_and_lowly_mp3.zip


## 不坐享其成，选择自己折腾可以继续看：

### 功能特点

- 自动从网站提取MP3文件链接
- 支持使用Node.js直接下载
- 支持使用aria2c进行多线程加速下载
- 自动创建下载目录和下载列表
- 支持下载完整性验证

### 安装要求

- Node.js (v12或更高版本)
- npm
- aria2c (可选，用于加速下载)

### 安装步骤

1. 克隆此仓库
   ```bash
   git clone https://github.com/你的用户名/gentle_and_lowly_mp3_download.git
   cd gentle_and_lowly_mp3_download
   ```

2. 安装依赖
   ```bash
   npm install
   ```

3. 如果需要使用aria2加速下载，请安装aria2
   ```bash
   # macOS
   brew install aria2
   
   # Ubuntu/Debian
   sudo apt-get install aria2
   ```

### 使用方法

#### 方法1：使用Node.js直接下载

```bash
node download_mp3.js
```

#### 方法2：使用aria2加速下载

```bash
node aria_download.js
```
或者使用提供的shell脚本：
```bash
bash download_with_aria2.sh
```

#### 生成/更新 M3U 在线播放列表

如需从 [yanjingbook.com](https://yanjingbook.com/Gentle_and_Lowly#book-toc) 重新提取章节音频链接并生成 `gentle_and_lowly.m3u`：

```bash
node generate_m3u.js
```

#### 单独运行验证脚本

运行以下命令以验证所有MP3文件是否已正确下载：
```bash
node verify_downloads.js
```

该脚本会检查下载目录中的文件是否有缺失，以上方法1、2执行到最后都已调用该脚本进行了验证。

### 文件说明

- `mp3/`: 从 `gentle_and_lowly_mp3.zip` 解压出的全书 25 个 MP3 音频文件
- `gentle_and_lowly_mp3.m3u`: 指向本仓库 `mp3/` 目录的 M3U 在线播放列表
- `gentle_and_lowly.m3u`: 《柔和谦卑》全书 25 篇真人朗读的 M3U 在线播放列表（直指网站 MP3 地址）
- `generate_m3u.js`: 从 yanjingbook.com 提取全书 MP3 链接并生成 `gentle_and_lowly.m3u`
- `download_mp3.js`: 使用Node.js直接下载MP3文件
- `aria_download.js`: 生成aria2下载列表并使用aria2c下载
- `download_with_aria2.sh`: 用aria_download.js生成下载任务文件，用aria2c下载，完成后验证，打包为gentle_and_lowly_mp3.zip
- `mp3_download_list.txt`: 自动生成的aria2下载列表
- `verify_downloads.js`: 下载完整性验证脚本
- `gentle_and_lowly_mp3.zip`: 打包好的全部mp3文件

### 下载内容

本工具下载的是《柔和谦卑》有声书的MP3文件，这些文件将被保存在项目目录下的`gentle_and_lowly_mp3`文件夹中。

### 许可证

[ISC](https://opensource.org/licenses/ISC)

### 免责声明

本工具仅用于个人学习使用。请尊重版权，不要商业贩售下载的内容。使用本工具下载的内容版权归原作者所有。
