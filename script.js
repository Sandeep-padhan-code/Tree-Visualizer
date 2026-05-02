"use strict";

const canvas = document.getElementById("treeCanvas");
const ctx = canvas.getContext("2d");

const controls = {
  treeType: document.getElementById("treeType"),
  valueInput: document.getElementById("valueInput"),
  insertBtn: document.getElementById("insertBtn"),
  randomBtn: document.getElementById("randomBtn"),
  resetBtn: document.getElementById("resetBtn"),
  beginnerMode: document.getElementById("beginnerMode"),
  speedControl: document.getElementById("speedControl"),
  autoBtn: document.getElementById("autoBtn"),
  prevStepBtn: document.getElementById("prevStepBtn"),
  nextStepBtn: document.getElementById("nextStepBtn"),
  stepText: document.getElementById("stepText"),
  stepCounter: document.getElementById("stepCounter"),
  progressBar: document.getElementById("progressBar"),
  traversalOutput: document.getElementById("traversalOutput"),
  downloadBtn: document.getElementById("downloadBtn")
};

class TreeNode {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
    this.height = 1;
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.id = TreeNode.nextId++;
  }
}
TreeNode.nextId = 1;

class StepRecorder {
  constructor() {
    this.steps = [];
  }

  add(message, options = {}) {
    this.steps.push({
      message,
      highlightId: options.highlightId ?? null,
      unbalancedId: options.unbalancedId ?? null,
      balancedId: options.balancedId ?? null,
      snapshot: cloneTree(options.snapshot) ?? null
    });
  }
}

class BinarySearchTree {
  constructor() {
    this.root = null;
  }

  insert(value, recorder) {
    if (!this.root) {
      this.root = new TreeNode(value);
      recorder.add(`Inserted ${value} as the root node.`, {
        highlightId: this.root.id,
        snapshot: this.root
      });
      return;
    }

    this.root = this.insertNode(this.root, value, recorder);
  }

  insertNode(node, value, recorder) {
    // BST rule: smaller values go left, larger or equal values go right.
    recorder.add(`Visit ${node.value}. ${value} is ${value < node.value ? "smaller" : "greater or equal"}, so move ${value < node.value ? "left" : "right"}.`, {
      highlightId: node.id,
      snapshot: this.root
    });

    if (value < node.value) {
      if (!node.left) {
        node.left = new TreeNode(value);
        recorder.add(`Left child is empty. Insert ${value} to the left of ${node.value}.`, {
          highlightId: node.left.id,
          snapshot: this.root
        });
      } else {
        this.insertNode(node.left, value, recorder);
      }
    } else if (!node.right) {
      node.right = new TreeNode(value);
      recorder.add(`Right child is empty. Insert ${value} to the right of ${node.value}.`, {
        highlightId: node.right.id,
        snapshot: this.root
      });
    } else {
      this.insertNode(node.right, value, recorder);
    }

    return node;
  }
}

class AVLTree extends BinarySearchTree {
  insert(value, recorder) {
    this.root = this.insertAVL(this.root, value, recorder);
  }

  insertAVL(node, value, recorder) {
    if (!node) {
      const created = new TreeNode(value);
      recorder.add(`Found an empty position. Insert ${value}.`, {
        highlightId: created.id,
        snapshot: this.root ?? created
      });
      return created;
    }

    recorder.add(`Visit ${node.value}. Follow BST rules before checking balance.`, {
      highlightId: node.id,
      snapshot: this.root
    });

    if (value < node.value) {
      node.left = this.insertAVL(node.left, value, recorder);
    } else {
      node.right = this.insertAVL(node.right, value, recorder);
    }

    // AVL trees update height on the way back up the recursion.
    this.updateHeight(node);
    const balance = this.balanceFactor(node);
    recorder.add(`Recalculate ${node.value}: height = ${node.height}, balance factor = ${balance}.`, {
      highlightId: node.id,
      balancedId: Math.abs(balance) <= 1 ? node.id : null,
      unbalancedId: Math.abs(balance) > 1 ? node.id : null,
      snapshot: this.root
    });

    // A balance outside [-1, 1] tells us which rotation case is needed.
    if (balance > 1 && value < node.left.value) {
      recorder.add(`LL case at ${node.value}: the left subtree is too tall and the new value went left-left. Rotate right.`, {
        unbalancedId: node.id,
        snapshot: this.root
      });
      return this.rotateRight(node, recorder, "Right rotation fixes the LL case.");
    }

    if (balance < -1 && value >= node.right.value) {
      recorder.add(`RR case at ${node.value}: the right subtree is too tall and the new value went right-right. Rotate left.`, {
        unbalancedId: node.id,
        snapshot: this.root
      });
      return this.rotateLeft(node, recorder, "Left rotation fixes the RR case.");
    }

    if (balance > 1 && value >= node.left.value) {
      recorder.add(`LR case at ${node.value}: rotate the left child left, then rotate ${node.value} right.`, {
        unbalancedId: node.id,
        snapshot: this.root
      });
      node.left = this.rotateLeft(node.left, recorder, "First half of LR: left rotation on the child.");
      return this.rotateRight(node, recorder, "Second half of LR: right rotation on the unbalanced node.");
    }

    if (balance < -1 && value < node.right.value) {
      recorder.add(`RL case at ${node.value}: rotate the right child right, then rotate ${node.value} left.`, {
        unbalancedId: node.id,
        snapshot: this.root
      });
      node.right = this.rotateRight(node.right, recorder, "First half of RL: right rotation on the child.");
      return this.rotateLeft(node, recorder, "Second half of RL: left rotation on the unbalanced node.");
    }

    return node;
  }

  height(node) {
    return node ? node.height : 0;
  }

  updateHeight(node) {
    node.height = 1 + Math.max(this.height(node.left), this.height(node.right));
  }

  balanceFactor(node) {
    return node ? this.height(node.left) - this.height(node.right) : 0;
  }

  rotateRight(y, recorder, message) {
    // Right rotation: the left child becomes the new top of this subtree.
    const x = y.left;
    const movedSubtree = x.right;
    x.right = y;
    y.left = movedSubtree;
    this.updateHeight(y);
    this.updateHeight(x);
    recorder.add(`${message} ${x.value} moves above ${y.value}.`, {
      highlightId: x.id,
      balancedId: x.id,
      snapshot: x
    });
    return x;
  }

  rotateLeft(x, recorder, message) {
    // Left rotation: the right child becomes the new top of this subtree.
    const y = x.right;
    const movedSubtree = y.left;
    y.left = x;
    x.right = movedSubtree;
    this.updateHeight(x);
    this.updateHeight(y);
    recorder.add(`${message} ${y.value} moves above ${x.value}.`, {
      highlightId: y.id,
      balancedId: y.id,
      snapshot: y
    });
    return y;
  }
}

class HeapTree {
  constructor(type) {
    this.type = type;
    this.values = [];
    this.root = null;
  }

  insert(value, recorder) {
    this.values.push(value);
    let index = this.values.length - 1;
    recorder.add(`Add ${value} at the next open heap position, index ${index}.`, {
      highlightId: this.nodeId(index),
      snapshot: this.toTree()
    });

    while (index > 0) {
      // Heapify up: compare the new value with its parent and swap if needed.
      const parent = Math.floor((index - 1) / 2);
      const shouldSwap = this.type === "minHeap"
        ? this.values[index] < this.values[parent]
        : this.values[index] > this.values[parent];

      recorder.add(`Compare child ${this.values[index]} with parent ${this.values[parent]}.`, {
        highlightId: this.nodeId(index),
        balancedId: shouldSwap ? null : this.nodeId(parent),
        snapshot: this.toTree()
      });

      if (!shouldSwap) {
        recorder.add(`Heap property is satisfied, so heapify stops here.`, {
          balancedId: this.nodeId(parent),
          snapshot: this.toTree()
        });
        break;
      }

      const childValue = this.values[index];
      const parentValue = this.values[parent];
      [this.values[index], this.values[parent]] = [this.values[parent], this.values[index]];
      recorder.add(`Swap ${childValue} with ${parentValue} to restore the ${this.type === "minHeap" ? "min" : "max"} heap rule.`, {
        highlightId: this.nodeId(parent),
        snapshot: this.toTree()
      });
      index = parent;
    }

    this.root = this.toTree();
  }

  nodeId(index) {
    return 100000 + index;
  }

  toTree(index = 0) {
    if (index >= this.values.length) return null;
    const node = new TreeNode(this.values[index]);
    node.id = this.nodeId(index);
    node.left = this.toTree(index * 2 + 1);
    node.right = this.toTree(index * 2 + 2);
    node.height = getTreeHeight(node);
    return node;
  }
}

const appState = {
  tree: new BinarySearchTree(),
  steps: [],
  stepIndex: -1,
  autoTimer: null,
  nodePositions: new Map(),
  activeRoot: null
};

function parseValues(text) {
  return text
    .split(",")
    .map(item => Number(item.trim()))
    .filter(value => Number.isFinite(value));
}

function createTree(type) {
  TreeNode.nextId = 1;
  if (type === "avl") return new AVLTree();
  if (type === "minHeap" || type === "maxHeap") return new HeapTree(type);
  return new BinarySearchTree();
}

function addValues(values) {
  if (!values.length) {
    controls.stepText.textContent = "Enter one number or a comma-separated list such as 30,20,10.";
    return;
  }

  const recorder = new StepRecorder();
  for (const value of values) {
    recorder.add(`Start inserting ${value}.`, { snapshot: getCurrentRoot() });
    appState.tree.insert(value, recorder);
    recorder.add(`Finished inserting ${value}. The tree now satisfies the ${getTreeLabel()} rules.`, {
      balancedId: getCurrentRoot()?.id ?? null,
      snapshot: getCurrentRoot()
    });
  }
  appState.steps = recorder.steps;
  appState.stepIndex = -1;
  showStep(0);

  if (!controls.beginnerMode.checked) {
    startAutoPlay();
  }
}

function getCurrentRoot() {
  return appState.tree instanceof HeapTree ? appState.tree.toTree() : appState.tree.root;
}

function cloneTree(node) {
  if (!node) return null;
  const copy = Object.create(TreeNode.prototype);
  copy.value = node.value;
  copy.id = node.id;
  copy.height = node.height;
  copy.x = node.x ?? 0;
  copy.y = node.y ?? 0;
  copy.targetX = node.targetX ?? 0;
  copy.targetY = node.targetY ?? 0;
  copy.left = cloneTree(node.left);
  copy.right = cloneTree(node.right);
  return copy;
}

function getTreeLabel() {
  const labels = {
    bst: "BST",
    avl: "AVL",
    minHeap: "min heap",
    maxHeap: "max heap"
  };
  return labels[controls.treeType.value];
}

function getTreeHeight(node) {
  if (!node) return 0;
  return 1 + Math.max(getTreeHeight(node.left), getTreeHeight(node.right));
}

function showStep(index) {
  if (!appState.steps.length) {
    appState.stepIndex = -1;
    appState.activeRoot = getCurrentRoot();
    controls.stepText.textContent = "Choose a tree type, enter values, and press Insert.";
    updateProgress();
    drawTree(appState.activeRoot, {});
    return;
  }

  appState.stepIndex = Math.max(0, Math.min(index, appState.steps.length - 1));
  const step = appState.steps[appState.stepIndex];
  appState.activeRoot = step.snapshot;
  controls.stepText.textContent = step.message;
  updateProgress();
  drawTree(appState.activeRoot, step);
}

function updateProgress() {
  const total = appState.steps.length;
  const current = total ? appState.stepIndex + 1 : 0;
  controls.stepCounter.textContent = `${current} / ${total}`;
  controls.progressBar.style.width = total ? `${(current / total) * 100}%` : "0%";
}

function startAutoPlay() {
  stopAutoPlay();
  if (!appState.steps.length) return;
  controls.autoBtn.textContent = "Pause";

  appState.autoTimer = setInterval(() => {
    if (appState.stepIndex >= appState.steps.length - 1) {
      stopAutoPlay();
      return;
    }
    showStep(appState.stepIndex + 1);
  }, Number(controls.speedControl.value));
}

function stopAutoPlay() {
  clearInterval(appState.autoTimer);
  appState.autoTimer = null;
  controls.autoBtn.textContent = "Auto Play";
}

function layoutTree(root) {
  if (!root) return;
  const nodes = [];
  collectInorder(root, nodes, 0);
  const levelHeight = 92;
  const marginX = 58;
  const availableWidth = canvas.width - marginX * 2;
  const gap = nodes.length > 1 ? availableWidth / (nodes.length - 1) : 0;

  nodes.forEach((item, order) => {
    item.node.targetX = nodes.length === 1 ? canvas.width / 2 : marginX + order * gap;
    item.node.targetY = 58 + item.depth * levelHeight;
    const old = appState.nodePositions.get(item.node.id);
    item.node.x = old ? old.x + (item.node.targetX - old.x) * 0.28 : item.node.targetX;
    item.node.y = old ? old.y + (item.node.targetY - old.y) * 0.28 : item.node.targetY;
  });

  animateToTargets(root);
}

function collectInorder(node, nodes, depth) {
  if (!node) return;
  collectInorder(node.left, nodes, depth + 1);
  nodes.push({ node, depth });
  collectInorder(node.right, nodes, depth + 1);
}

function animateToTargets(root) {
  let frames = 0;
  const frameCount = 18;
  const step = appState.steps[appState.stepIndex] ?? {};

  function tick() {
    frames += 1;
    forEachNode(root, node => {
      node.x += (node.targetX - node.x) * 0.32;
      node.y += (node.targetY - node.y) * 0.32;
      appState.nodePositions.set(node.id, { x: node.x, y: node.y });
    });
    paint(root, step);
    if (frames < frameCount) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

function drawTree(root, step) {
  if (!root) {
    paintEmpty();
    return;
  }
  resizeCanvasForDisplay();
  layoutTree(root, step);
}

function resizeCanvasForDisplay() {
  const rect = canvas.getBoundingClientRect();
  const nextWidth = Math.round(rect.width);
  const nextHeight = Math.round(rect.height);
  if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
    canvas.width = nextWidth;
    canvas.height = nextHeight;
  }
}

function paintEmpty() {
  resizeCanvasForDisplay();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#66758a";
  ctx.font = "18px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Your tree will appear here", canvas.width / 2, canvas.height / 2);
}

function paint(root, step = {}) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawEdges(root);
  drawNodes(root, step);
}

function drawEdges(node) {
  if (!node) return;
  ctx.strokeStyle = "#9aa9bd";
  ctx.lineWidth = 3;
  if (node.left) drawEdge(node, node.left);
  if (node.right) drawEdge(node, node.right);
  drawEdges(node.left);
  drawEdges(node.right);
}

function drawEdge(parent, child) {
  ctx.beginPath();
  ctx.moveTo(parent.x, parent.y);
  ctx.lineTo(child.x, child.y);
  ctx.stroke();
}

function drawNodes(node, step) {
  if (!node) return;
  drawNodes(node.left, step);
  drawNode(node, step);
  drawNodes(node.right, step);
}

function drawNode(node, step) {
  const radius = 28;
  let fill = "#f8fbff";
  if (node.id === step.highlightId) fill = "#facc15";
  if (node.id === step.unbalancedId) fill = "#ef4444";
  if (node.id === step.balancedId) fill = "#22c55e";

  ctx.beginPath();
  ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = "#233044";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = fill === "#ef4444" ? "#ffffff" : "#17202a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 17px Inter, system-ui, sans-serif";
  ctx.fillText(String(node.value), node.x, node.y - (controls.treeType.value === "avl" ? 7 : 0));

  if (controls.treeType.value === "avl") {
    const bf = getBalanceForDisplay(node);
    ctx.font = "700 10px Inter, system-ui, sans-serif";
    ctx.fillText(`h:${node.height} b:${bf}`, node.x, node.y + 13);
  }
}

function getBalanceForDisplay(node) {
  return getTreeHeight(node.left) - getTreeHeight(node.right);
}

function forEachNode(node, callback) {
  if (!node) return;
  callback(node);
  forEachNode(node.left, callback);
  forEachNode(node.right, callback);
}

function traversal(type) {
  const output = [];
  const root = getCurrentRoot();

  function walk(node) {
    if (!node) return;
    if (type === "preorder") output.push(node.value);
    walk(node.left);
    if (type === "inorder") output.push(node.value);
    walk(node.right);
    if (type === "postorder") output.push(node.value);
  }

  walk(root);
  return output;
}

function resetApp() {
  stopAutoPlay();
  appState.tree = createTree(controls.treeType.value);
  appState.steps = [];
  appState.stepIndex = -1;
  appState.nodePositions.clear();
  appState.activeRoot = null;
  controls.valueInput.value = "";
  controls.traversalOutput.textContent = "Traversal output appears here.";
  showStep(-1);
}

controls.insertBtn.addEventListener("click", () => {
  stopAutoPlay();
  addValues(parseValues(controls.valueInput.value));
});

controls.valueInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    stopAutoPlay();
    addValues(parseValues(controls.valueInput.value));
  }
});

controls.randomBtn.addEventListener("click", () => {
  const values = Array.from({ length: 7 }, () => Math.floor(Math.random() * 90) + 10);
  controls.valueInput.value = values.join(",");
  stopAutoPlay();
  addValues(values);
});

controls.resetBtn.addEventListener("click", resetApp);

controls.treeType.addEventListener("change", resetApp);

controls.nextStepBtn.addEventListener("click", () => {
  stopAutoPlay();
  showStep(appState.stepIndex + 1);
});

controls.prevStepBtn.addEventListener("click", () => {
  stopAutoPlay();
  showStep(appState.stepIndex - 1);
});

controls.autoBtn.addEventListener("click", () => {
  if (appState.autoTimer) {
    stopAutoPlay();
  } else {
    if (appState.stepIndex >= appState.steps.length - 1) showStep(0);
    startAutoPlay();
  }
});

controls.speedControl.addEventListener("input", () => {
  if (appState.autoTimer) startAutoPlay();
});

document.querySelectorAll("[data-traversal]").forEach(button => {
  button.addEventListener("click", () => {
    const type = button.dataset.traversal;
    const values = traversal(type);
    controls.traversalOutput.textContent = values.length
      ? `${button.textContent}: ${values.join(" -> ")}`
      : "Build a tree before running a traversal.";
  });
});

controls.downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "tree-visualizer.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});

window.addEventListener("resize", () => drawTree(appState.activeRoot ?? getCurrentRoot(), appState.steps[appState.stepIndex] ?? {}));

resetApp();
