import { CodeBlock } from "./dialogs";
import { withTheme, type Theme } from "./theme";

// Source is requested only after the user switches to the code tab.
const files = import.meta.glob<string>("../examples/**/*.tsx", { eager: true, query: "?raw", import: "default" });

export default function ExampleSource({ file, theme }: { file: string; theme: Theme }) {
  return <CodeBlock name={file.split("/").pop()} code={withTheme(files["../examples/" + file], theme)} />;
}
