"""Check a local evidence packet and optionally render a plain-text brief."""
import argparse
import json
from pathlib import Path

LABELS = {
    "decision": "已决定",
    "finding": "进展与发现",
    "risk": "风险",
    "conflict": "口径冲突",
    "action": "下一步",
    "question": "待确认",
}


def unique_keys(pairs):
    result = dict(pairs)
    if len(pairs) != len(result):
        raise ValueError("JSON 对象存在重复字段")
    return result


def fields(value, at, required, optional=()):
    if not isinstance(value, dict):
        raise ValueError(f"{at} 需要一个对象")
    for key in required:
        if key not in value:
            raise ValueError(f"{at} 缺少 {key}")
    if set(value).difference(required, optional):
        raise ValueError(f"{at} 有未定义字段，请对照示例检查")


def text(value, at, multiline=False):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{at} 需要非空文本")
    if not multiline and (value != value.strip() or len(value.splitlines()) != 1
                          or any(ord(c) < 32 for c in value)):
        raise ValueError(f"{at} 需要单行文本且首尾无空白")
    value.encode("utf-8")
    return value


def rows(data, at):
    if not isinstance(data, list) or not data:
        raise ValueError(f"{at} 需要非空数组")
    for index, entry in enumerate(data):
        yield entry, f"{at}[{index}]"


def check(packet):
    fields(packet, "摘要包", ("version", "sources", "items"), ("title",))
    version = text(packet["version"], "version")
    title = text(packet.get("title", "摘要"), "title")
    sources = {}
    for source, at in rows(packet["sources"], "sources"):
        fields(source, at, ("id", "version", "locator", "text"))
        key = text(source["id"], at + ".id")
        if key in sources:
            raise ValueError(f"{at}.id 与其他来源重复")
        if source["version"] != version:
            raise ValueError(f"{at}.version 与摘要版本不一致")
        text(source["locator"], at + ".locator")
        text(source["text"], at + ".text", multiline=True)
        sources[key] = source

    groups = {kind: [] for kind in LABELS}
    for item, at in rows(packet["items"], "items"):
        extra = ("owner", "due") if isinstance(item, dict) and item.get("kind") == "action" else ()
        fields(item, at, ("kind", "text", "evidence"), extra)
        kind = text(item["kind"], at + ".kind")
        if kind not in LABELS:
            raise ValueError(f"{at}.kind 未定义")
        body = text(item["text"], at + ".text")
        citations = []
        seen = set()
        for ref, ref_at in rows(item["evidence"], at + ".evidence"):
            fields(ref, ref_at, ("source", "quote"))
            key = text(ref["source"], ref_at + ".source")
            if key not in sources:
                raise ValueError(f"{ref_at}.source 找不到对应来源")
            source = sources[key]
            quote = text(ref["quote"], ref_at + ".quote", multiline=True)
            if quote not in source["text"]:
                raise ValueError(f"{ref_at}.quote 无法在相应来源中逐字找到")
            token = (key, quote.strip())
            if token in seen:
                raise ValueError(f"{ref_at} 重复引用同一摘录")
            seen.add(token)
            citations.append(f"[{key} · {source['locator']}]")
        if kind == "conflict" and len({excerpt for _, excerpt in seen}) < 2:
            raise ValueError(f"{at} 的冲突缺少另一方的证据")
        if kind == "action":
            for key, label in (("owner", "负责人"), ("due", "期限")):
                value = item.get(key)
                if value is not None:
                    text(value, at + "." + key)
                    if not any(value in excerpt for _, excerpt in seen):
                        raise ValueError(f"{at}.{key} 在此项证据中无逐字依据")
                body += f"　{label} " + (value or "待确认")
        groups[kind].append("- " + body + "　" + " ".join(dict.fromkeys(citations)))

    lines = [f"{title} · {version}"]
    for kind, entries in groups.items():
        if entries:
            lines.extend(["", LABELS[kind], *entries])
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description="校验本地摘要包的版本、来源和逐字摘录。语义仍需复核。")
    parser.add_argument("packet", type=Path)
    parser.add_argument("--render", action="store_true", help="校验通过后输出含来源的纯文本摘要")
    args = parser.parse_args()
    try:
        packet = json.loads(args.packet.read_text(encoding="utf-8-sig"), object_pairs_hook=unique_keys)
        result = check(packet)
    except OSError:
        parser.exit(1, "无法读取摘要包，请检查文件路径和权限。\n")
    except (ValueError, RecursionError) as exc:
        parser.exit(1, f"校验失败，{exc}\n")
    print(result if args.render else "版本、引用和摘录检查通过。请复核原文语境与业务判断。")


if __name__ == "__main__":
    main()
