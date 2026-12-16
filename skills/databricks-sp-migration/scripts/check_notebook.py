"""Read-only structural checks for exported Databricks SQL notebooks."""
import argparse
import re
from pathlib import Path

HEADER = "-- Databricks notebook source"
SEPARATOR = "-- COMMAND ----------"
CTAS = re.compile(r"^create\s+(?:or\s+replace\s+)?table\b.*?\bas\s*(?:select\b|with\b|values\b|\()", re.I | re.S)
MAGIC = re.compile(r"^-- MAGIC(?:[ \t]|$)", re.M)


def mask_sql(text):
    """Keep line breaks and SQL tokens, hiding literals, quoted names and comments."""
    out = list(text)
    pos = 0
    while pos < len(text):
        start = pos
        literal = False
        if text.startswith("--", pos):
            if MAGIC.match(text, pos):
                raise ValueError("魔法命令与普通 SQL 或注释应分单元")
            pos = text.find("\n", pos)
            if pos < 0:
                pos = len(text)
        elif text.startswith("/*", pos):
            pos += 2
            depth = 1
            while pos < len(text) and depth:
                if text.startswith("/*", pos):
                    depth += 1
                    pos += 2
                elif text.startswith("*/", pos):
                    depth -= 1
                    pos += 2
                else:
                    pos += 1
            if depth:
                raise ValueError("块注释未闭合")
        elif text[pos] in "'\"`":
            literal = True
            quote = text[pos]
            pos += 1
            while pos < len(text):
                if text.startswith(quote * 2, pos) or (text[pos] == "\\" and quote != "`"):
                    pos += 2
                elif text[pos] == quote:
                    pos += 1
                    break
                else:
                    pos += 1
            else:
                raise ValueError("引号未闭合")
        elif text.startswith("$$", pos):
            literal = True
            pos = text.find("$$", pos + 2)
            if pos < 0:
                raise ValueError("双美元符号未闭合")
            pos += 2
        else:
            pos += 1
            continue
        for idx in range(start, pos):
            if out[idx] != "\n":
                out[idx] = " "
        if literal:
            out[start] = "?"
    return "".join(out)


def check_cell(lines, catalog):
    body = [line for line in lines if line.strip()]
    if not body:
        raise ValueError("空单元")
    if MAGIC.match(body[0]):
        if catalog or not re.match(r"^-- MAGIC\s+%\w+", body[0]):
            raise ValueError("检查首行魔法命令与 Catalog 单元位置")
        if not all(MAGIC.match(line) for line in body):
            raise ValueError("魔法命令正文缺少 -- MAGIC 前缀，或与 SQL 混在同一单元")
        return False

    sql = mask_sql("\n".join(lines))
    if re.search(r"(?:\A|;)\s*%[a-zA-Z]", sql):
        raise ValueError("存在裸魔法命令")
    if catalog:
        match = re.fullmatch(r"\s*USE\s+CATALOG\s+IDENTIFIER\s*\(\s*:(\w+)\s*\)\s*;\s*", sql, re.I)
        if not match or match.group(1) != catalog:
            raise ValueError(f"首单元应只包含 USE CATALOG IDENTIFIER(:{catalog});")
        return False
    if sql.lstrip().startswith("{"):
        raise ValueError("检查是否仍有 JSON 外壳")
    statements = [s.strip() for s in sql.split(";") if s.strip()]
    # A compound block can legitimately contain semicolons. Leave it for manual review.
    if len(statements) > 1 and not re.search(r"(?i)\bbegin\b", sql) and any(CTAS.match(s) for s in statements):
        raise ValueError("独立建表查询应单独占一个单元")
    # USE changes the session context even when no specific Catalog parameter is required.
    return any(not re.match(r"USE\b", statement, re.I) for statement in statements)


def inspect(path, catalog):
    if path.suffix.lower() != ".sql" or not path.is_file() or path.is_symlink():
        raise ValueError("请指定常规 .sql 文件")
    lines = path.read_text(encoding="utf-8").split("\n")
    if lines[0].startswith("\ufeff"):
        raise ValueError("请保存为 UTF-8 无 BOM")
    if lines[0] != HEADER:
        raise ValueError(f"首行应为 {HEADER}")
    if HEADER in lines[1:]:
        raise ValueError("发现重复文件头")
    start = 1
    has_sql = False
    count = 0
    for idx in range(1, len(lines) + 1):
        if idx < len(lines) and lines[idx] != SEPARATOR:
            if re.fullmatch(r"\s*--\s*COMMAND\s+-+\s*", lines[idx], re.I):
                raise ValueError(f"第 {idx + 1} 行的分隔符应为 {SEPARATOR}")
            continue
        count += 1
        try:
            if check_cell(lines[start:idx], catalog if count == 1 else None):
                has_sql = True
        except ValueError as exc:
            raise ValueError(f"单元 {count}（起始行 {start + 1}）{exc}") from exc
        start = idx + 1
    if not has_sql:
        raise ValueError("未找到独立的业务 SQL 单元")
    return count


def main():
    parser = argparse.ArgumentParser(description="只读检查 SQL Notebook 源格式，不执行 SQL。")
    parser.add_argument("files", nargs="+", type=Path)
    parser.add_argument("--catalog-param", help="可选，首单元要求的参数名，不含冒号")
    args = parser.parse_args()
    if args.catalog_param is not None and not re.fullmatch(r"[a-zA-Z_]\w*", args.catalog_param):
        parser.error("Catalog 参数名应从字母或下划线开始，后接字母、数字或下划线")
    failed = False
    for path in args.files:
        try:
            count = inspect(path, args.catalog_param)
        except (OSError, ValueError) as error:
            failed = True
            print(f"{path}　检查失败　{error}")
        else:
            print(f"{path}　{count} 个单元通过静态检查，未执行 SQL 或验证业务结果")
    return int(failed)


if __name__ == "__main__":
    raise SystemExit(main())
