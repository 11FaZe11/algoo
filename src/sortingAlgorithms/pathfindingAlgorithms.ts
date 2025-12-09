// Node Interface
export interface Node {
    row: number;
    col: number;
    isStart: boolean;
    isFinish: boolean;
    distance: number;
    isVisited: boolean;
    isWall: boolean;
    previousNode: Node | null;
    totalDistance: number; // For A* (f = g + h)
    heuristic: number;     // For A* (h)
}

// --- Algorithms ---

export function dijkstra(grid: Node[][], startNode: Node, finishNode: Node): Node[] {
    const visitedNodesInOrder: Node[] = [];
    startNode.distance = 0;
    const unvisitedNodes = getAllNodes(grid);

    while (unvisitedNodes.length) {
        sortNodesByDistance(unvisitedNodes);
        const closestNode = unvisitedNodes.shift();
        if (!closestNode) return visitedNodesInOrder;

        // If we hit a wall, skip it
        if (closestNode.isWall) continue;

        // If closest node is at infinite distance, we are trapped
        if (closestNode.distance === Infinity) return visitedNodesInOrder;

        closestNode.isVisited = true;
        visitedNodesInOrder.push(closestNode);

        if (closestNode === finishNode) return visitedNodesInOrder;

        updateUnvisitedNeighbors(closestNode, grid);
    }
    return visitedNodesInOrder;
}

export function aStar(grid: Node[][], startNode: Node, finishNode: Node): Node[] {
    const visitedNodesInOrder: Node[] = [];
    startNode.distance = 0; // g-score
    startNode.totalDistance = 0; // f-score

    // Simple priority queue (array sorted by totalDistance)
    let openSet: Node[] = [startNode];

    while (openSet.length > 0) {
        sortNodesByTotalDistance(openSet);
        const closestNode = openSet.shift();
        if (!closestNode) return visitedNodesInOrder;

        if (closestNode.isWall) continue;

        closestNode.isVisited = true;
        visitedNodesInOrder.push(closestNode);

        if (closestNode === finishNode) return visitedNodesInOrder;

        const neighbors = getUnvisitedNeighbors(closestNode, grid);
        for (const neighbor of neighbors) {
            if (neighbor.isWall) continue;

            const tentativeG = closestNode.distance + 1;

            if (tentativeG < neighbor.distance) {
                neighbor.previousNode = closestNode;
                neighbor.distance = tentativeG;
                neighbor.heuristic = manhattanDistance(neighbor, finishNode);
                neighbor.totalDistance = neighbor.distance + neighbor.heuristic;

                if (!openSet.includes(neighbor) && !neighbor.isVisited) {
                    openSet.push(neighbor);
                }
            }
        }
    }
    return visitedNodesInOrder;
}

export function bfs(grid: Node[][], startNode: Node, finishNode: Node): Node[] {
    const visitedNodesInOrder: Node[] = [];
    const queue: Node[] = [startNode];
    startNode.isVisited = true;

    while (queue.length) {
        const currentNode = queue.shift();
        if (!currentNode) continue;

        visitedNodesInOrder.push(currentNode);
        if (currentNode === finishNode) return visitedNodesInOrder;

        const neighbors = getUnvisitedNeighbors(currentNode, grid);
        for (const neighbor of neighbors) {
            if (!neighbor.isVisited && !neighbor.isWall) {
                neighbor.isVisited = true;
                neighbor.previousNode = currentNode;
                queue.push(neighbor);
            }
        }
    }
    return visitedNodesInOrder;
}

export function dfs(grid: Node[][], startNode: Node, finishNode: Node): Node[] {
    const visitedNodesInOrder: Node[] = [];
    const stack: Node[] = [startNode];
    // Stack DFS needs careful handling for graph traversal to avoid cycles if not using visited set immediately
    // Here we use stack and mark visited when popping or pushing? 
    // Standard iterative DFS:
    stack.push(startNode);

    while (stack.length) {
        const currentNode = stack.pop();
        if (!currentNode) continue;

        if (!currentNode.isVisited) {
            currentNode.isVisited = true;
            visitedNodesInOrder.push(currentNode);
            if (currentNode === finishNode) return visitedNodesInOrder;

            const neighbors = getUnvisitedNeighbors(currentNode, grid);
            // Push neighbors to stack
            for (const neighbor of neighbors) {
                if (!neighbor.isWall && !neighbor.isVisited) {
                    neighbor.previousNode = currentNode;
                    stack.push(neighbor);
                }
            }
        }
    }
    return visitedNodesInOrder;
}

// --- Helpers ---

function sortNodesByDistance(unvisitedNodes: Node[]) {
    unvisitedNodes.sort((nodeA, nodeB) => nodeA.distance - nodeB.distance);
}

function sortNodesByTotalDistance(nodes: Node[]) {
    nodes.sort((nodeA, nodeB) => nodeA.totalDistance - nodeB.totalDistance);
}

function updateUnvisitedNeighbors(node: Node, grid: Node[][]) {
    const unvisitedNeighbors = getUnvisitedNeighbors(node, grid);
    for (const neighbor of unvisitedNeighbors) {
        neighbor.distance = node.distance + 1;
        neighbor.previousNode = node;
    }
}

function getUnvisitedNeighbors(node: Node, grid: Node[][]): Node[] {
    const neighbors: Node[] = [];
    const { col, row } = node;
    if (row > 0) neighbors.push(grid[row - 1][col]);
    if (row < grid.length - 1) neighbors.push(grid[row + 1][col]);
    if (col > 0) neighbors.push(grid[row][col - 1]);
    if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]);
    return neighbors.filter(neighbor => !neighbor.isVisited);
}

function getAllNodes(grid: Node[][]): Node[] {
    const nodes: Node[] = [];
    for (const row of grid) {
        for (const node of row) {
            nodes.push(node);
        }
    }
    return nodes;
}

function manhattanDistance(nodeA: Node, nodeB: Node): number {
    return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
}

export function getNodesInShortestPathOrder(finishNode: Node): Node[] {
    const nodesInShortestPathOrder: Node[] = [];
    let currentNode: Node | null = finishNode;
    while (currentNode !== null) {
        nodesInShortestPathOrder.unshift(currentNode);
        currentNode = currentNode.previousNode;
    }
    return nodesInShortestPathOrder;
}

// --- Maze Generation ---

// Improved Recursive Division Maze Logic
export function getRecursiveDivisionMaze(grid: Node[][]): Node[] {
    const walls: Node[] = [];
    const height = grid.length;
    const width = grid[0].length;

    // Add outer walls for aesthetics (optional, but good for maze feel)
    // Vertical borders
    for (let r = 0; r < height; r++) {
        if (setWall(grid[r][0], walls)) { };
        if (setWall(grid[r][width - 1], walls)) { };
    }
    // Horizontal borders
    for (let c = 0; c < width; c++) {
        if (setWall(grid[0][c], walls)) { };
        if (setWall(grid[height - 1][c], walls)) { };
    }

    // Recursively divide the interior
    divide(grid, 1, height - 2, 1, width - 2, isHorizontal(width - 2, height - 2), walls);
    return walls;
}

function divide(grid: Node[][], r1: number, r2: number, c1: number, c2: number, horizontal: boolean, walls: Node[]) {
    if (r2 < r1 || c2 < c1) return;

    if (horizontal) {
        // Horizontal Wall
        let possibleRows = [];
        for (let r = r1; r <= r2; r++) {
            // Prefer even rows if possible to keep "rooms" open, or just random. 
            // To ensure passability in a grid graph, we usually wall on even, hole on odd, or vice versa.
            // Let's just pick any row for now.
            possibleRows.push(r);
        }
        if (possibleRows.length === 0) return;

        let row = possibleRows[Math.floor(Math.random() * possibleRows.length)];
        let hole = Math.floor(Math.random() * (c2 - c1 + 1)) + c1;

        for (let c = c1; c <= c2; c++) {
            if (c !== hole) {
                setWall(grid[row][c], walls);
            }
        }

        divide(grid, r1, row - 1, c1, c2, isHorizontal(c2 - c1, row - 1 - r1), walls);
        divide(grid, row + 1, r2, c1, c2, isHorizontal(c2 - c1, r2 - (row + 1)), walls);
    } else {
        // Vertical Wall
        let possibleCols = [];
        for (let c = c1; c <= c2; c++) {
            possibleCols.push(c);
        }
        if (possibleCols.length === 0) return;

        let col = possibleCols[Math.floor(Math.random() * possibleCols.length)];
        let hole = Math.floor(Math.random() * (r2 - r1 + 1)) + r1;

        for (let r = r1; r <= r2; r++) {
            if (r !== hole) {
                setWall(grid[r][col], walls);
            }
        }

        divide(grid, r1, r2, c1, col - 1, isHorizontal(col - 1 - c1, r2 - r1), walls);
        divide(grid, r1, r2, col + 1, c2, isHorizontal(c2 - (col + 1), r2 - r1), walls);
    }
}

function isHorizontal(width: number, height: number): boolean {
    if (width < height) return true;
    else if (height < width) return false;
    else return Math.random() < 0.5;
}

function setWall(node: Node, walls: Node[]): boolean {
    if (!node.isStart && !node.isFinish) {
        // We push to walls array for animation. 
        // We do NOT set isWall=true here yet if we want animation to handle it, 
        // OR we set it but visualizer handles animation order. 
        // Logic in Visualizer: animateMaze iterates walls and toggles class. 
        // Then final state update sets isWall=true.
        walls.push(node);
        return true;
    }
    return false;
}

export function generateRandomMaze(grid: Node[][]): Node[] {
    const walls: Node[] = [];
    for (const row of grid) {
        for (const node of row) {
            if (!node.isStart && !node.isFinish && Math.random() < 0.3) {
                walls.push(node);
            }
        }
    }
    return walls;
}
