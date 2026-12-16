import { Table, TableHeader, TableHead, TableBody, TableCell, TableRow, StatusTag } from "@project-ui/react";
import "@project-ui/react/styles.css";

const rows = [
  { id: "01", name: "设计规范", owner: "周宁", ready: true },
  { id: "02", name: "产品手册", owner: "林夏", ready: false },
  { id: "03", name: "使用指南", owner: "沈舟", ready: true },
];

export default function Example() {
  return <div className="ui-kit" style={{ width: 500, maxWidth: "100%" }}>
    <Table aria-label="资料列表">
      <TableHeader><TableRow>
        <TableHead>名称</TableHead><TableHead>作者</TableHead><TableHead>状态</TableHead>
      </TableRow></TableHeader>
      <TableBody>{rows.map(row => <TableRow key={row.id}>
        <TableCell>{row.name}</TableCell><TableCell>{row.owner}</TableCell>
        <TableCell><StatusTag label={row.ready ? "已发布" : "草稿"}
          color={row.ready ? "var(--ui-light-green)" : "var(--ui-light-gray)"} /></TableCell>
      </TableRow>)}</TableBody>
    </Table>
  </div>;
}
