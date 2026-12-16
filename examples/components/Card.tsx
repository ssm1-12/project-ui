import { useState } from "react";
import {
  Button, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, StatusTag,
} from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const [pinned, setPinned] = useState(false);
  return <div className="ui-kit" style={{ width: 340, maxWidth: "100%" }}>
    <Card>
      <CardHeader>
        <CardTitle>界面设计规范</CardTitle>
        <CardDescription>12 个文件 · 今天更新</CardDescription>
      </CardHeader>
      <CardContent>
        <div style={{ display: "flex", gap: 6 }} aria-hidden>
          {["primary", "accent", "ink", "border"].map(token =>
            <div key={token} style={{ flex: 1, height: 52, borderRadius: "var(--ui-control-radius)",
              background: "var(--ui-" + token + ")" }} />)}
        </div>
      </CardContent>
      <CardFooter style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 8, borderColor: "var(--ui-border)" }}>
        <StatusTag label="已发布" color="var(--ui-light-green)" variant="soft" />
        <Button type="button" size="sm" variant={pinned ? "outline" : "default"}
          aria-pressed={pinned} onClick={() => setPinned(!pinned)}>
          {pinned ? "取消收藏" : "收藏"}
        </Button>
      </CardFooter>
    </Card>
  </div>;
}
