import type { Option } from "../domain/types";
import { SearchablePick, type PickProps } from "./SearchablePick";

export type PersonPickerProps = PickProps & { people: readonly Option[] };

export function PersonPicker({ people, ...props }: PersonPickerProps) {
  return <SearchablePick {...props} items={people} searchPlaceholder="搜索姓名或邮箱"
    noMatchMessage={people.length ? "未找到匹配的人员" : "暂无可选人员"} />;
}
