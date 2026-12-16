#!/usr/bin/env python3
"""Read-only first pass over supplied files. No records are copied to the output."""
import argparse
import hashlib
import json
from pathlib import Path
import posixpath
from xml.etree import ElementTree as ET
from zipfile import BadZipFile, ZipFile


def digest(file):
    checksum = hashlib.sha256()
    with file.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            checksum.update(chunk)
    return checksum.hexdigest()


def sheets(file):
    result = []
    with ZipFile(file) as book:
        def xml(name):
            if book.getinfo(name).file_size > 4_000_000:
                raise ValueError("工作簿元数据过大")
            return ET.fromstring(book.read(name))

        targets = {r.attrib["Id"]: r.attrib["Target"] for r in xml("xl/_rels/workbook.xml.rels")
                   if r.get("TargetMode") != "External"}
        for sheet in xml("xl/workbook.xml").iterfind(".//{*}sheet"):
            rid = next((v for k,v in sheet.attrib.items() if k.endswith("}id")),None)
            if rid not in targets:
                continue
            name = posixpath.normpath(posixpath.join("xl", targets[rid])).lstrip("/")
            if not name.startswith("xl/worksheets/"):
                continue
            with book.open(name) as data:
                rows = []
                entry = {"工作表":sheet.get("name"),"状态": sheet.get("state","visible")}
                for _,element in ET.iterparse(data,events=("end",)):
                    kind = element.tag.split("}")[-1]
                    if kind == "dimension":
                        entry["表内声明范围"] = element.get("ref")
                    if kind == "row":
                        texts = sum(1 for cell in element if cell.get("t") in ("s","str","inlineStr") and len(cell))
                        if texts >= 2:
                            rows.append((texts, element.get("r")))
                        if len(rows) >= 3 or int(element.get("r","0")) >= 18:
                            break
                    if data.tell() > 2_000_000:
                        break
                entry["可能的表头行"] = [int(i) for _,i in rows if i]
                result.append(entry)
    return result


def inspect(paths):
    seen, result = {}, []
    for path in paths:
        row = {"材料":path.name}
        result.append(row)
        try:
            checksum = digest(path)
            row["内容指纹"] = checksum[:12]
            if checksum in seen:
                row["重复于第几份"] = seen[checksum]
                continue
            seen[checksum] = len(result)
            if path.suffix.lower() in (".xlsx",".xlsm"):
                row["工作表概况"] = sheets(path)
        except (OSError, KeyError, ValueError, ET.ParseError, BadZipFile, RuntimeError) as exc:
            row["需单独检查"] = type(exc).__name__
    return result


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", nargs="+",type=Path)
    print(json.dumps(inspect(parser.parse_args().files),ensure_ascii=False,indent=2))
