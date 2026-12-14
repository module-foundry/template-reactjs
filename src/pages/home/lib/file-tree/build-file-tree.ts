export interface FileEntry {
  name: string;
  children?: FileEntry[];
}

export const buildFileTree = (paths: readonly string[]): FileEntry[] => {
  const folders = new Map<string, string[]>();
  const files: FileEntry[] = [];

  for (const path of paths) {
    const relative = path.startsWith("/") ? path.slice(1) : path;
    const separator = relative.indexOf("/");

    if (separator === -1) {
      files.push({ name: relative });
      continue;
    }

    const name = relative.slice(0, separator);
    const children = folders.get(name) ?? [];
    children.push(relative.slice(separator + 1));
    folders.set(name, children);
  }

  const directories = Array.from(folders, ([name, children]) => ({
    name,
    children: buildFileTree(children),
  }));

  const byName = (a: FileEntry, b: FileEntry): number => a.name.localeCompare(b.name);

  return [...directories.sort(byName), ...files.sort(byName)];
};
