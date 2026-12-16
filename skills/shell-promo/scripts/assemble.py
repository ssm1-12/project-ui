"""Write timed review materials and optionally assemble approved local PNG shots."""
import argparse
import html
import json
from pathlib import Path
import re
import subprocess
import tempfile


def timecode(seconds):
    minutes, sec = divmod(seconds, 60)
    hour, minute = divmod(minutes, 60)
    return f"{hour:02}:{minute:02}:{sec:02},000"


def line(item, key, label):
    value = item.get(key) if isinstance(item, dict) else None
    if (not isinstance(value, str) or not value.strip() or
            value.splitlines() != [value] or "\0" in value):
        raise ValueError(f"{label} {key} 必须是非空单行文本")
    return value.strip()


def markdown(value):
    return re.sub(r"([\\|`*_[\]])", r"\\\1", html.escape(value, quote=False))


def write_materials(plan, folder):
    title = line(plan, "title", "计划")
    shots = plan.get("shots")
    if not isinstance(shots, list) or not shots:
        raise ValueError("shots 必须是非空数组")
    table = ["# " + markdown(title), "", "| 画帧 | 时间码 | 场景 | 画面 | 旁白 | 字幕 |",
             "| --- | --- | --- | --- | --- | --- |"]
    voices, subs = [], []
    start = 0
    for number, shot in enumerate(shots, 1):
        label = f"镜头 {number}"
        scene, visual, voice, caption = (line(shot, k, label)
                                         for k in ("scene", "visual", "voice", "caption"))
        duration = shot.get("seconds")
        if type(duration) is not int or duration <= 0:
            raise ValueError(f"{label} seconds 必须是正整数")
        end = start + duration
        if end >= 100 * 3600:
            raise ValueError("总时长超过两位小时字幕时间码范围")
        interval = f"{timecode(start)[:-4]} – {timecode(end)[:-4]}"
        cells = [f"{number:02}.png", interval, scene, visual, voice, caption]
        table.append("| " + " | ".join(map(markdown, cells)) + " |")
        voices.append(f"[{interval}] {voice}")
        subs.append(f"{number}\n{timecode(start)} --> {timecode(end)}\n{html.escape(caption, quote=False)}\n")
        start = end
    for name, lines in [("shots.md", table), ("narration.txt", voices), ("subtitles.srt", subs)]:
        (folder / name).write_text("\n".join(lines) + "\n", encoding="utf-8")
    return start


def render(shots, total, folder, frames, audio):
    # Restrict inputs to named local files and explicit demuxers, never playlists.
    cmd = ["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-n"]
    filters = []
    for index, shot in enumerate(shots):
        path = frames / f"{index + 1:02}.png"
        if not path.is_file() or path.is_symlink():
            raise ValueError(f"缺少本地 PNG 画帧或画帧为符号链接：{path.name}")
        cmd.extend(["-protocol_whitelist", "file", "-f", "image2pipe", "-c:v", "png",
                    "-framerate", "30", "-i", str(path.resolve())])
        loops = shot["seconds"] * 30 - 1
        filters.append(
            f"[{index}:v]trim=end_frame=1,scale=1280:720:force_original_aspect_ratio=decrease:"
            "force_divisible_by=2,pad=1280:720:(ow-iw)/2:(oh-ih)/2:white,setsar=1,format=yuv420p,"
            f"loop=loop={loops}:size=1:start=0,setpts=N/(30*TB)[v{index}]"
        )
    count = len(shots)
    filters.append("".join(f"[v{i}]" for i in range(count)) + f"concat=n={count}:v=1:a=0[out]")
    cmd.extend(["-f", "srt", "-i", str(folder / "subtitles.srt")])
    if audio:
        fmt = audio.suffix[1:].lower()
        if fmt not in {"wav", "mp3"} or not audio.is_file():
            raise ValueError("--audio 需要本地 WAV 或 MP3 文件")
        source = ["-protocol_whitelist", "file", "-f", fmt, "-i", str(audio.resolve())]
        probe = ["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries",
                 "stream=duration", "-of", "default=nw=1:nk=1", *source]
        duration = subprocess.check_output(probe, text=True).strip()
        if duration in ("", "N/A") or not 0 < float(duration) <= total:
            raise ValueError(f"音轨时长无法确认或超过计划的 {total} 秒，请调整后重试")
        cmd.extend(source)
    cmd.extend(["-filter_complex", ";".join(filters), "-map", "[out]", "-map", f"{count}:s:0",
                "-c:v", "libx264", "-r", "30", "-c:s", "mov_text", "-metadata:s:s:0", "language=zho"])
    if audio:
        cmd.extend(["-map", f"{count + 1}:a:0", "-c:a", "aac", "-af", f"apad=whole_dur={total}"])
    subprocess.run([*cmd, "-movflags", "+faststart", str(folder / "review.mp4")], check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plan", type=Path)
    parser.add_argument("--out", type=Path, required=True, help="新建的交付目录")
    parser.add_argument("--frames", type=Path, help="完整画帧所在目录（01.png、02.png…）")
    parser.add_argument("--audio", type=Path, help="已混好的本地 WAV 或 MP3 音轨")
    args = parser.parse_args()
    if args.audio and not args.frames:
        parser.error("--audio 需要同时提供 --frames")
    if args.out.exists() or args.out.is_symlink():
        parser.error("--out 指定的目录已存在，请换用新目录")
    try:
        plan = json.loads(args.plan.read_text(encoding="utf-8-sig"))
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=args.out.parent.resolve()) as tmp:
            stage = Path(tmp)
            total = write_materials(plan, stage)
            if args.frames:
                render(plan["shots"], total, stage, args.frames, args.audio)
            args.out.mkdir()
            for file in stage.iterdir():
                file.rename(args.out / file.name)
        print(f"共 {len(plan['shots'])} 个镜头，{total} 秒。已输出至 {args.out}")
    except subprocess.CalledProcessError as error:
        parser.error(f"{error.cmd[0]} 处理失败，请检查媒体文件和编码器")
    except (ValueError, OSError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
