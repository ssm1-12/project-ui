import type { ComponentType } from "react";

// The preview and the code tab both read the same example file.
const demos = import.meta.glob<{ default: ComponentType }>("../examples/**/*.tsx", { eager: true });

export default function LiveDemo({ file }: { file: string }) {
  const Example = demos["../examples/" + file].default;
  return <Example />;
}
