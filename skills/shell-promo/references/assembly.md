# 从分镜到样片

在独立工作目录里编辑分镜。镜头结构见 [storyboard.json](../examples/storyboard.json)，下列命令从技能目录运行，使用 Python 3.9+。每次选择尚不存在的输出目录。

```sh
python3 scripts/assemble.py examples/storyboard.json --out review-text
```

每个镜头有正整数秒数 `seconds`，以及单行的段落名 `scene`、画面指示 `visual`、旁白 `voice` 和精简字幕 `caption`。各镜头首尾相接，时间从零累计。脚本输出 `shots.md`、`narration.txt` 和 `subtitles.srt`，仅整理文案时不需要视频工具。

## 制作审阅样片

1. 根据镜头表准备完整画帧，顺序命名为 `01.png`、`02.png` 等。推荐 1280×720 或同一比例的更大尺寸。片头、背景、图表、产品截屏与标注需在画帧中排好，底部预留字幕空间。
2. 如需配音，按照旁白时间码录制或使用获准的声音，预先混合配乐。确保音轨从第一个镜头开始，短于总时长的尾部会补静音。超长时先重新剪辑或调整镜头时长。精确卡点优先用 WAV。
3. 本地提供带 libx264 和 mov_text 的 FFmpeg。带音轨时还需 ffprobe。将下面的文件路径替换为已准备的素材，静音审阅时去掉 `--audio` 和对应文件名。

```sh
python3 scripts/assemble.py work/plan.json --out review-cut --frames work/frames --audio work/mix.wav
```

`review.mp4` 按静态画帧剪接，保留可选字幕轨。播放器不显示时开启字幕或加载同目录下的 SRT。脚本不负责绘制画帧、合成语音、生成动效或发送视频。要交付正式宣传片时，根据用户的发布要求继续完成动态画面、字幕与声音审核。
