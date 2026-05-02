# Tree Visualizer Web App

A beginner-friendly, fully client-side web app for learning how common tree data structures work. Users can insert values, watch the tree change, and read step-by-step explanations for traversal decisions, insertion locations, balancing, rotations, and heapify operations.

## Features

- Binary Search Tree insertion
- AVL Tree insertion with height, balance factor, and LL, RR, LR, RL rotations
- Min Heap and Max Heap insertion with heapify-up steps
- Single value and comma-separated input, such as `30,20,10`
- Random values and reset controls
- Manual `Next Step` learning mode
- Automatic animation mode with speed control
- Current, balanced, and unbalanced node highlighting
- Inorder, preorder, and postorder traversal buttons
- Export the current canvas as a PNG image
- Responsive layout for laptop and smaller screens

## How To Run

Open `index.html` directly in a modern browser. No build step, server, paid API, or package install is required.

## Project Structure

```text
tree-visualizer/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Screenshots

Add screenshots here after running the app:

- `screenshots/bst-demo.png`
- `screenshots/avl-rotation-demo.png`
- `screenshots/heap-demo.png`

## Learning Outcomes

After using this app, learners should understand:

- How BST insertion chooses left or right at each node
- Why AVL trees calculate height and balance factor after insertion
- How LL, RR, LR, and RL rotations restore AVL balance
- How heaps use array positions to maintain a complete binary tree
- How heapify swaps values upward until the min-heap or max-heap property is restored
