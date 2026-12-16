import { useState } from "react";
import { Input } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const [query, setQuery] = useState("");
  return <div className="ui-kit" style={{ width: 300, maxWidth: "100%" }}>
    <Input type="search" aria-label="搜索" placeholder="输入关键词搜索"
      value={query} onChange={event => setQuery(event.target.value)} />
  </div>;
}
