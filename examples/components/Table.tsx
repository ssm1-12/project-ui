import { useState } from "react";
import {
  Button, Input, Table, TableHeader, TableHead, TableBody, TableCell, TableRow, StatusTag,
} from "@project-ui/react";
import "@project-ui/react/styles.css";

const rows = [
  { id: "01", name: "设计规范", owner: "周宁", ready: true, views: 824 },
  { id: "02", name: "产品手册", owner: "林夏", ready: false, views: 26 },
  { id: "03", name: "使用指南", owner: "沈舟", ready: true, views: 368 },
];

export default function Example() {
  const [query, setQuery] = useState("");
  const [descending, setDescending] = useState(true);
  const visible = rows.filter(row => (row.name + row.owner).includes(query.trim()))
    .sort((a, b) => descending ? b.views - a.views : a.views - b.views);
  return <div className="ui-kit" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)",
    width: 560, maxWidth: "100%", gap: 12 }}>
    <Input type="search" aria-label="搜索资料" placeholder="搜索名称或作者" value={query}
      style={{ maxWidth: 260 }} onChange={event => setQuery(event.target.value)} />
    <div style={{ background: "var(--ui-surface)", border: "1px solid var(--ui-border)",
      borderRadius: "var(--ui-radius)", overflow: "hidden" }}>
      <Table aria-label="资料列表" style={{ minWidth: 345 }}>
        <TableHeader><TableRow>
          <TableHead scope="col">名称</TableHead><TableHead scope="col">作者</TableHead>
          <TableHead scope="col" aria-sort={descending ? "descending" : "ascending"}>
            <Button type="button" variant="ghost" size="xs" onClick={() => setDescending(!descending)}>
              浏览量 {descending ? "↓" : "↑"}
            </Button>
          </TableHead>
          <TableHead scope="col">状态</TableHead>
        </TableRow></TableHeader>
        <TableBody>
          {visible.map(row => <TableRow key={row.id}>
            <TableCell>{row.name}</TableCell><TableCell>{row.owner}</TableCell>
            <TableCell>{row.views}</TableCell>
            <TableCell><StatusTag label={row.ready ? "已发布" : "草稿"}
              color={row.ready ? "var(--ui-light-green)" : "var(--ui-light-gray)"} /></TableCell>
          </TableRow>)}
          {!visible.length && <TableRow><TableCell colSpan={4}>未找到相关资料</TableCell></TableRow>}
        </TableBody>
      </Table>
    </div>
  </div>;
}
