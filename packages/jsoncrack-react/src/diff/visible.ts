import type { DiffModel, DiffNode } from "./types";

export function findDiffNode(model: DiffModel, path: string): DiffNode | undefined {
  return model.nodes.find(node => node.path === path);
}

export function getVisibleDiffPaths(model: DiffModel, onlyChanges: boolean): Set<string> {
  if (!onlyChanges) {
    return new Set(model.nodes.map(node => node.path));
  }

  const visiblePaths = new Set<string>([model.root.path]);

  for (const node of model.nodes) {
    if (node.status !== "unchanged" || node.isDerived) {
      visiblePaths.add(node.path);
    }
  }

  return visiblePaths;
}
