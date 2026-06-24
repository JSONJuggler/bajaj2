function processHierarchy(data) {
  const invalid_entries = [];
  const duplicate_edges = [];

  const edgeSet = new Set();
  const childParent = {};
  const validEdges = [];

  const regex = /^[A-Z]->[A-Z]$/;

  for (let item of data) {
    item = item.trim();

    if (!regex.test(item)) {
      invalid_entries.push(item);
      continue;
    }

    const [parent, child] = item.split("->");

    if (parent === child) {
      invalid_entries.push(item);
      continue;
    }

    if (edgeSet.has(item)) {
      if (!duplicate_edges.includes(item))
        duplicate_edges.push(item);
      continue;
    }

    edgeSet.add(item);

    if (childParent[child]) {
      continue;
    }

    childParent[child] = parent;
    validEdges.push([parent, child]);
  }

  const graph = {};
  const nodes = new Set();

  validEdges.forEach(([p, c]) => {
    nodes.add(p);
    nodes.add(c);

    if (!graph[p]) graph[p] = [];
    graph[p].push(c);
  });

  const children = new Set(Object.keys(childParent));

  const roots = [...nodes].filter(node => !children.has(node));

  const visitedGlobal = new Set();

  const hierarchies = [];

  let total_trees = 0;
  let total_cycles = 0;

  let largestDepth = 0;
  let largest_tree_root = "";

  function buildTree(node, path = new Set()) {
    if (path.has(node)) {
      return { cycle: true };
    }

    path.add(node);

    let tree = {};

    let maxDepth = 1;

    for (let child of (graph[node] || [])) {
      const result = buildTree(child, new Set(path));

      if (result.cycle)
        return { cycle: true };

      tree[child] = result.tree;

      maxDepth = Math.max(
        maxDepth,
        result.depth + 1
      );
    }

    return {
      tree,
      depth: maxDepth
    };
  }

  roots.forEach(root => {
    const result = buildTree(root);

    if (result.cycle) {
      total_cycles++;

      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
    } else {
      total_trees++;

      hierarchies.push({
        root,
        tree: {
          [root]: result.tree
        },
        depth: result.depth
      });

      if (
        result.depth > largestDepth ||
        (
          result.depth === largestDepth &&
          root < largest_tree_root
        )
      ) {
        largestDepth = result.depth;
        largest_tree_root = root;
      }
    }

    visitedGlobal.add(root);
  });

  const allNodes = [...nodes];

  const unvisited = allNodes.filter(
    n => !roots.includes(n)
  );

  const checked = new Set();

  for (let node of unvisited) {
    if (checked.has(node))
      continue;

    const seen = new Set();

    let current = node;

    while (current) {
      if (seen.has(current)) {
        total_cycles++;

        hierarchies.push({
          root: [...seen].sort()[0],
          tree: {},
          has_cycle: true
        });

        break;
      }

      seen.add(current);
      checked.add(current);

      current = graph[current]?.[0];
    }
  }

  return {
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees,
      total_cycles,
      largest_tree_root
    }
  };
}

module.exports = processHierarchy;