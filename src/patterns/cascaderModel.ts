export type CascaderOption = {
  /** Unique among siblings. Different branches can reuse the same value. */
  value: string;
  label: string;
  children?: readonly CascaderOption[];
  disabled?: boolean;
};

export type CascaderRow = CascaderOption & { path: string[] };

export function samePath(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((id, i) => id === b[i]);
}

// Never display a partial match when the host removes or moves a leaf.
export function resolveSelection(options: readonly CascaderOption[], value: readonly string[]) {
  const selection: CascaderOption[] = [];
  for (const id of value) {
    const node = options.find(option => option.value === id);
    if (!node) return [];
    selection.push(node);
    options = node.children ?? [];
  }
  return options.length ? [] : selection;
}

export function visibleColumns(options: readonly CascaderOption[], expanded: readonly string[]) {
  const columns: CascaderRow[][] = [];
  const parent: string[] = [];
  while (options.length) {
    const rows = options.map(option => ({ ...option, path: [...parent, option.value] }));
    columns.push(rows);
    const branch = rows.find(row => row.value === expanded[parent.length]);
    if (!branch?.children?.length || branch.disabled) break;
    parent.push(branch.value);
    options = branch.children;
  }
  return columns;
}

function normalize(text: string) {
  return text.normalize("NFKC").toLowerCase();
}

export function searchPaths(options: readonly CascaderOption[], query: string) {
  const terms = normalize(query).split(/[\s/]+/).filter(Boolean);
  const matches: CascaderRow[] = [];
  function visit(nodes: readonly CascaderOption[], parents: string[], labels: string[]) {
    for (const node of nodes) {
      if (node.disabled) continue;
      const path = [...parents, node.value];
      const names = [...labels, node.label];
      if (node.children?.length) {
        visit(node.children, path, names);
      } else {
        const label = names.join(" / ");
        const text = normalize(label + " " + path.join(" / "));
        if (terms.every(term => text.includes(term))) matches.push({ ...node, label, path });
      }
    }
  }
  visit(options, [], []);
  return matches;
}

export function moveOption(rows: readonly CascaderRow[], from: number, direction: 1 | -1) {
  let index = from < 0 && direction < 0 ? 0 : from;
  for (let i = 0; i < rows.length; i++) {
    index = (index + direction + rows.length) % rows.length;
    if (!rows[index].disabled) return rows[index].path;
  }
  return [];
}
