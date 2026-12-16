import { useState } from "react";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const [pinned, setPinned] = useState(false);
  return <div className="ui-kit" style={{ width: 300, maxWidth: "100%" }}>
    <Card>
      <CardHeader>
        <CardTitle>设计资料</CardTitle>
        <CardDescription>12 个文件 · 今天更新</CardDescription>
      </CardHeader>
      <CardContent>
        <Button type="button" variant="outline" aria-pressed={pinned} onClick={() => setPinned(!pinned)}>
          {pinned ? "取消收藏" : "收藏"}
        </Button>
      </CardContent>
    </Card>
  </div>;
}
