#!/usr/bin/env python3
"""Build an offline project review demo and a recap from a brief or a small revision."""
import argparse
import json
import re
import tempfile
from copy import deepcopy
from datetime import date
from pathlib import Path

TEMPLATE = Path(__file__).resolve().parents[1] / "assets" / "workbench.html"
TERMS = dict(project="项目", stage="阶段", item="事项", group="分组", review="复盘")
ACTIONS = {"create": "新建项目", "update": "更新阶段", "add": "登记事项", "close": "关闭事项"}
ROLES = [{"name": "项目负责人", "can": list(ACTIONS)}, {"name": "观察员", "can": []}]
RULES = {
    "metric": ("首页未结统计", {"projects": "按有未结事项的项目去重", "items": "逐条计未结事项"},
               "同一项目留两条事项，先关一条再关第二条。对照卡片数字与下钻明细。"),
    "overdue": ("阶段逾期", {"off": "不显示逾期", "after": "晚于截止日才逾期", "on": "截止当天即逾期"},
                "用已完成和未完成阶段分别试昨天、今天、明天和无日期。核对项目按编号去重。"),
    "review": ("复盘范围", {"off": "不启用复盘", "open": "全部未结事项", "due": "截止到演示日的未结事项"},
               "各放一条已关闭、今天到期、未来到期和无日期事项，核对复盘与明细。"),
    "finish": ("阶段收尾", {"allow": "允许带未结事项完成阶段", "block": "有未结事项的阶段不能完成"},
               "保留一条未结事项尝试完成所在阶段，核对能否完成及事项本身的状态。")
}
LABELS = {"title":"标题","goal":"演示目标","asOf":"演示基准日","terms":"业务用语","roles":"角色操作",
          "stages":"阶段清单","fields":"项目字段","kinds":"事项类型","projects":"样例数据",
          "rules":"业务口径","evidence":"判断依据","questions":"待确认问题","assumptions":"演示假设"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique_keys(pairs):
    result = {}
    for key, value in pairs:
        require(key not in result, "JSON 键重复 " + key)
        result[key] = value
    return result


def read(path):
    obj = json.loads(path.read_text(encoding="utf-8-sig"), object_pairs_hook=unique_keys)
    require(isinstance(obj, dict), "请用 JSON 对象描述业务。")
    return obj


def check_keys(data, allowed, where):
    require(isinstance(data, dict), where + " 应为对象。")
    extras = set(data) - set(allowed)
    require(not extras, where + " 有未支持字段 " + ", ".join(sorted(extras)))


def text(value, where, optional=False):
    require(isinstance(value, str) and (optional or value.strip()), where + " 需要有效文本。")
    return value.strip()


def day(value, where):
    require(isinstance(value, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", value), where + " 请用 YYYY-MM-DD。")
    try:
        date.fromisoformat(value)
    except ValueError as exc:
        raise ValueError(where + " 日期无效。") from exc
    return value


def strings(values, where, optional=False):
    require(isinstance(values, list) and (optional or values), where + " 需要文本列表。")
    items = [text(v, where) for v in values]
    require(len(set(items)) == len(items), where + " 不能重名。")
    return items


def mock(b):
    # A deliberately asymmetric sample distinguishes projects from items.
    baseline = date.fromisoformat(b["asOf"])
    def when(offset):
        return date.fromordinal(max(1, min(date.max.toordinal(), baseline.toordinal() + offset))).isoformat()
    sample = []
    for i, owner in enumerate(["林夏", "周宁", "陈晨"]):
        stages = []
        for j, name in enumerate(b["stages"]):
            state = "已完成" if i == 2 else ("进行中" if j == 0 else "待开始")
            stages.append(dict(name=name, owner=owner, due=when(i - 1 + j * 4 if i < 2 else -2),
                               status=state, progress=["已核对清单，等待补充资料。","已安排复核。","已交付。"][i] if j == 0 else ""))
        items = [dict(stage=b["stages"][0], kind=b["kinds"][j % len(b["kinds"])],
                      title=title, owner=owner, due=when(i - 1 + j * 3), closed=False)
                 for j, title in enumerate([["补齐交接资料", "约定复核时间"], ["确认交付清单"], []][i])]
        sample.append(dict(id="P%02d" % (i + 1), name=b["terms"]["project"] + " " + "ABC"[i],
                           group=["一组", "二组", "一组"][i], owner=owner, stages=stages, items=items,
                           fields={key: "" for key in b["fields"]}))
    return sample


def normalize(raw):
    check_keys(raw, LABELS, "业务说明")
    b = deepcopy(raw)
    for key in ("title", "goal"):
        b[key] = text(b.get(key), key)
    b["asOf"] = day(b.get("asOf", date.today().isoformat()), "asOf")
    b["stages"] = strings(b.get("stages"), "stages")
    b["kinds"] = strings(b.get("kinds", ["待办"]), "kinds")
    b["fields"] = strings(b.get("fields", []), "fields", True)
    require(not set(b["fields"]) & {"__proto__", "constructor", "prototype"}, "请换用普通字段名。")
    check_keys(b.get("terms", {}), TERMS, "terms")
    b["terms"] = {k: text(v, "terms." + k) for k, v in {**TERMS, **b.get("terms", {})}.items()}
    check_keys(b.get("rules", {}), RULES, "rules")
    b["rules"] = {k: b.get("rules", {}).get(k, next(iter(v[1]))) for k, v in RULES.items()}
    for k, v in b["rules"].items():
        require(isinstance(v, str) and v in RULES[k][1], "rules." + k + " 仅支持 " + ", ".join(RULES[k][1]))
    roles = b.setdefault("roles", deepcopy(ROLES))
    require(isinstance(roles, list) and roles, "至少需要一个演示角色。")
    for role in roles:
        check_keys(role, ["name", "can"], "roles")
        role["name"] = text(role.get("name"), "角色名")
        role["can"] = strings(role.get("can"), "角色 can", True)
        require(set(role["can"]) <= set(ACTIONS), "未支持的角色操作，请核对 can。")
    strings([r["name"] for r in roles], "角色")
    for k in ("assumptions", "questions"):
        b[k] = strings(b.get(k, []), k, True)
    sources = b.setdefault("evidence", {})
    check_keys(sources, (set(LABELS) - {"evidence", "rules"}) | {"rules."+k for k in RULES}, "evidence")
    for key, source in sources.items():
        text(source, "依据 " + key)
        require(key in raw or (key.startswith("rules.") and key[6:] in raw.get("rules", {})), key + " 缺少对应配置。")
    if "projects" not in b:
        b["projects"] = mock(b)
    require(isinstance(b["projects"], list), "projects 需要列表。")
    for p in b["projects"]:
        check_keys(p, ["name","id","owner","group","stages","items","fields"], "项目")
        for key in ("name", "id", "owner"):
            p[key] = text(p.get(key), "项目 " + key)
        p["group"] = text(p.get("group", "未分组"), "项目分组")
        check_keys(p.get("fields", {}), b["fields"], "项目附加字段")
        p["fields"] = {k: text(p.get("fields", {}).get(k, ""), k, True) for k in b["fields"]}
        require(isinstance(p.get("stages"),list) and p["stages"], "每个项目至少需要一个阶段。")
        for s in p["stages"]:
            check_keys(s, ["name","owner","due","status","progress"], "阶段")
            require(s.get("name") in b["stages"], "阶段名称不在 stages 中，修改阶段时请同步样例。")
            s["owner"] = text(s.get("owner","待指派"), "阶段负责人")
            s["progress"] = text(s.get("progress",""), "进展", True)
            require(s.setdefault("status", "待开始") in ("待开始","进行中","已完成"), "阶段状态无效。")
            if s.setdefault("due", "") != "":
                day(s["due"], "阶段截止日")
        names = strings([s["name"] for s in p["stages"]], p["id"] + " 的阶段")
        require(isinstance(p.setdefault("items", []), list), "items 需要列表。")
        for item in p["items"]:
            check_keys(item, ["kind","title","stage","owner","due","closed"], "事项")
            require(item.get("stage") in names, "事项必须关联当前项目已有阶段。")
            require(item.setdefault("kind", b["kinds"][0]) in b["kinds"], "未知事项类型。")
            require(isinstance(item.setdefault("closed",False), bool), "closed 需要 true 或 false。")
            for key in ("title","owner"):
                item[key] = text(item.get(key), "事项 " + key)
            if item.setdefault("due", "") != "":
                day(item["due"], "事项截止日")
            if b["rules"]["finish"] == "block" and not item["closed"]:
                require(not any(s["name"] == item["stage"] and s["status"] == "已完成" for s in p["stages"]),
                        "已有完成阶段带未结事项。请先确认新规是否追溯旧数据，保留原样本。")
    strings([p["id"] for p in b["projects"]], "项目编号", True)
    return b


def revise(base, patch):
    check_keys(patch, LABELS, "变更")
    result = deepcopy(base)
    for k, v in patch.items():
        if k in ("rules", "terms", "evidence"):
            require(isinstance(v,dict), k + " 需要对象。")
            if k == "evidence":
                check_keys(v, (set(LABELS) - {"evidence", "rules"}) | {"rules."+r for r in RULES}, "evidence")
                for key, value in v.items():
                    if value is None:
                        result[k].pop(key, None)
                    else:
                        result[k][key] = value
            else:
                result[k].update(v)
        else:
            result[k] = v
    for key in list(base["evidence"]):
        changed = (base["rules"][key[6:]] != result["rules"][key[6:]]) if key.startswith("rules.") else base[key] != result[key]
        if changed and key not in patch.get("evidence", {}):
            result["evidence"].pop(key, None)
    return normalize(result)


def counts(b):
    t = b["asOf"]
    def expired(s):
        policy = b["rules"]["overdue"]
        return (policy != "off" and s["status"] != "已完成" and s["due"] and
                (s["due"] < t or (policy == "on" and s["due"] == t)))
    data = b["projects"]
    active = [(p["id"], item) for p in data for item in p["items"] if not item["closed"]]
    affected = len({id_ for id_, _ in active})
    if b["rules"]["metric"] == "projects":
        metric = b["terms"]["project"] + "数 " + str(affected)
    else:
        metric = b["terms"]["item"] + "条数 " + str(len(active))
    review = b["rules"]["review"]
    return {"项目总数": len(data), "已完成项目": sum(all(s["status"]=="已完成" for s in p["stages"]) for p in data),
            "逾期项目": sum(any(expired(s) for s in p["stages"]) for p in data) if b["rules"]["overdue"]!="off" else "关闭",
            "首页未结统计": metric, "复盘条数": "关闭" if review=="off" else
            sum(1 for _, i in active if review=="open" or (i["due"] and i["due"] <= t))}


def assumptions(b):
    missing = [RULES[k][0] + "采用“" + RULES[k][1][v] + "”。" for k,v in b["rules"].items() if "rules."+k not in b["evidence"]]
    labels = {"roles":"操作权限", "stages":"阶段划分", "kinds":"事项分类", "fields":"附加字段"}
    missing.extend(label + "尚待核实。" for key,label in labels.items() if key not in b["evidence"] and b[key])
    if any(s["owner"]=="待指派" for p in b["projects"] for s in p["stages"]):
        missing.append("有阶段尚未指派负责人，更新时请明确分工。")
    return b["assumptions"] + missing


def delta(base, b):
    changes=[]
    for key in LABELS:
        if key == "rules":
            for k,(label, choices, check) in RULES.items():
                before,after=base[key][k], b[key][k]
                if before != after:
                    changes.append(label + "从“" + choices[before] + "”改为“" + choices[after] + "”。" + check)
        elif key != "evidence" and base[key] != b[key]:
            action={"terms":"逐页核对术语与计量单位。", "roles":"分别以可写和只读身份操作同一阶段。",
                    "projects":"核对编号、阶段归属和事项行数，避免把换样本当成规则效果。",
                    "stages":"复测新建、更新和阶段收尾。", "fields":"复测录入、回显和旧记录。", "kinds":"核对新增和未结清单。"}
            changes.append(LABELS[key]+"已调整。"+action.get(key,"对照原始反馈检查。"))
    for key, source in base["evidence"].items():
        if key not in b["evidence"]:
            label = RULES[key[6:]][0] if key.startswith("rules.") else LABELS[key]
            changes.append(label + "的原依据已撤回，当前做法仅供演示。")
    return changes


def review(b, base):
    def local(label):
        vocab = {"项目": b["terms"]["project"], "阶段": b["terms"]["stage"], "事项": b["terms"]["item"],
                 "复盘": b["terms"]["review"]}
        return re.sub("项目|阶段|事项|复盘", lambda match: vocab[match.group(0)], label)
    def safe(value):
        return str(value).replace("&","&amp;").replace("<","&lt;").replace(">","&gt;").replace("|","&#124;").replace("\n"," ").replace("\r"," ")
    def bullets(values):
        return ["- "+safe(x) for x in values] or ["- 暂无"]
    out=["# "+safe(b["title"])+" · 评审单","",safe(b["goal"]),"",
         "以下数字由虚构样例按 "+b["asOf"]+" 计算，用于现场核对。", ""]
    if base:
        changes=delta(base,b)
        out+=["## 本轮只核对这些变化","",*bullets(local(x) for x in (changes or ["业务配置无变化，核对依据即可。"])),"","| 检查项 | 上一版 | 当前版 |","| --- | --- | --- |"]
        before=counts(base)
        out += [f"| {safe(local(key))} | {safe(before[key])} | {safe(v)} |" for key,v in counts(b).items()]
        unchanged=[LABELS[k] for k in ("projects","roles","stages","kinds","fields") if base[k]==b[k]]
        if unchanged:
            out+=["","沿用上一版的"+"、".join(unchanged)+"。"]
        for k in RULES:
            path = "rules." + k
            if base["evidence"].get(path) != b["evidence"].get(path):
                out += ["", RULES[k][0]+" · "+safe(base["evidence"].get(path,"演示假设"))+" → "+safe(b["evidence"].get(path,"演示假设"))]
        out+=[""]
    else:
        out+=["## 演示起点","",*bullets(f"{local(k)} · {v}" for k,v in counts(b).items()),""]
    out+=["## 可追溯的选择","", "| 判断项 | 目前的做法 | 依据或状态 |","| --- | --- | --- |"]
    for k,(label,options,_) in RULES.items():
        out.append(f"| {safe(local(label))} | {safe(local(options[b['rules'][k]]))} | {safe(b['evidence'].get('rules.'+k,'演示假设'))} |")
    out+=["",*bullets(local(LABELS[k])+" · "+v for k,v in b["evidence"].items() if not k.startswith("rules.")),
          "","## 角色与阶段","",safe("、".join(b["stages"])),"",
          *bullets(r["name"]+" · "+("、".join(local(ACTIONS[a]) for a in r["can"]) or "只读") for r in b["roles"]),
          "", "## 现场怎么验","","先对照首页与明细。用可操作角色更新一条，再切换其他角色核对差异。每次复测前可重置演示。",""]
    example=next(((p,i) for p in b["projects"] for i in p["items"] if not i["closed"]),None)
    if example and any("close" in r["can"] for r in b["roles"]):
        p,i=example
        after=deepcopy(b)
        after["projects"][b["projects"].index(p)]["items"][p["items"].index(i)]["closed"]=True
        effect=counts(after)
        who=next(r["name"] for r in b["roles"] if "close" in r["can"])
        msg=f"以{who}打开 {p['id']} {p['name']}，关闭“{i['title']}”。首页未结统计应为 {effect['首页未结统计']}。"
        if b["rules"]["review"]!="off":
            msg+=f"{b['terms']['review']}应剩 {effect['复盘条数']} 条。"
        out += [safe(msg),""]
    out+=[safe(local("所有角色看到同一批虚构数据。角色切换只演示操作范围，刷新恢复样例。阶段都已完成时，项目计入完成。完成阶段可关闭原有事项，不能新增事项。")),"","## 演示假设","",*bullets(assumptions(b)),
          "","## 带到下一轮的问题","",*bullets(b["questions"]),"","评审时记录实际操作、预期与差异。内部演示通过不代表业务方验收。",""]
    return "\n".join(out)


def export(b, target, base=None):
    require(not target.exists() and not target.is_symlink(), "输出目录已存在，请选新名称，避免覆盖旧版。")
    template=TEMPLATE.read_text(encoding="utf-8")
    require(template.count("__PROJECT_BRIEF__")==1, "原型模板缺少唯一配置位置。")
    data={k:v for k,v in b.items() if k!="evidence"}
    data["assumptions"]=assumptions(b)
    encoded=json.dumps(data,ensure_ascii=False).replace("&","\\u0026").replace("<","\\u003c").replace(">","\\u003e")
    files={"brief.json":json.dumps(b,ensure_ascii=False,indent=2)+"\n",
           "review.md":review(b,base), "index.html":template.replace("__PROJECT_BRIEF__",encoded)}
    target.parent.mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as temp:
        temp_path=Path(temp)
        for name,value in files.items():
            (temp_path/name).write_text(value,encoding="utf-8")
        # Only publish the complete set after every output has been written.
        temp_path.rename(target)


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("input",type=Path,help="首版业务说明，或仅含变化的 JSON 文件")
    cli.add_argument("--base",type=Path,help="上一版目录，包含 brief.json")
    cli.add_argument("--out",type=Path,required=True,help="新的输出目录")
    args=cli.parse_args()
    try:
        raw=read(args.input)
        base=normalize(read(args.base/"brief.json")) if args.base else None
        b=revise(base,raw) if base else normalize(raw)
        export(b,args.out,base)
        print(args.out / "index.html")
        print(json.dumps(counts(b),ensure_ascii=False))
    except (OSError,ValueError) as error:
        cli.error(str(error))


if __name__=="__main__":
    main()
