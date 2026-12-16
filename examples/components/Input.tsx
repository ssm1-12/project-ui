import { useId, useState } from "react";
import { Input } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const hint = useId();
  const [email, setEmail] = useState("");
  const [invalid, setInvalid] = useState(false);
  const field = { display: "grid", gap: 8, minWidth: 0 };
  return <div className="ui-kit" style={{ display: "grid", width: 540, maxWidth: "100%", gap: 18,
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))" }}>
    <div style={field}>
      <label htmlFor={hint + "-email"}><b>联系邮箱</b></label>
      <Input type="email" id={hint + "-email"} placeholder="name@example.com" value={email}
        aria-invalid={invalid} aria-describedby={hint}
        onChange={event => {
          setEmail(event.target.value);
          setInvalid(!event.target.validity.valid);
        }} />
      <span id={hint} role="status" style={{ color: invalid ? "var(--ui-red)" : "var(--ui-muted)" }}>
        {invalid ? "请输入有效的邮箱地址" : email ? "邮箱格式正确" : "用于接收更新通知"}
      </span>
    </div>
    <label style={field}>
      <b>账号编号</b>
      <Input disabled value="ID-8206" />
      <span style={{ color: "var(--ui-muted)" }}>由系统生成</span>
    </label>
  </div>;
}
