import React, { useState, useEffect, useRef } from 'react';
import './SortingVisualizer.css';
import * as sortingAlgorithms from '../sortingAlgorithms/sortingAlgorithms';
import * as searchingAlgorithms from '../sortingAlgorithms/searchingAlgorithms';
import * as pathfindingAlgorithms from '../sortingAlgorithms/pathfindingAlgorithms';
import { COMPLEXITY_DATA } from './ComplexityInfo';

// Constants
const PRIMARY_COLOR = '#39ff14';
const SECONDARY_COLOR = '#ff00ff';
const SUCCESS_COLOR = '#00ffff';
const MIN_ARRAY_SIZE = 5;
const MAX_ARRAY_SIZE = 200;
const MIN_SPEED = 1;
const MAX_SPEED = 100;

// Pathfinding Constants
const GRID_ROWS = 25;
const GRID_COLS = 50;

export default function SortingVisualizer() {
    // State
    const [array, setArray] = useState<number[]>([]);
    const [mode, setMode] = useState<'sorting' | 'searching' | 'pathfinding' | 'chat'>('sorting');
    const [sorting, setSorting] = useState(false);
    const [paused, setPaused] = useState(false);
    const [finished, setFinished] = useState(false);
    const [arraySize, setArraySize] = useState(50);
    const [animationSpeed, setAnimationSpeed] = useState(50);
    const [selectedAlgorithm, setSelectedAlgorithm] = useState('Bubble Sort');
    const [stepCount, setStepCount] = useState(0);
    const [customInput, setCustomInput] = useState('');
    const [targetValue, setTargetValue] = useState<string>('');
    const [logs, setLogs] = useState<string[]>([]);
    const [showCustomInput, setShowCustomInput] = useState(false);

    // Pathfinding State
    const [grid, setGrid] = useState<pathfindingAlgorithms.Node[][]>([]);
    const [mouseIsPressed, setMouseIsPressed] = useState(false);
    // Drag & Drop
    const [draggingNode, setDraggingNode] = useState<'start' | 'finish' | null>(null);
    const [startNodePos, setStartNodePos] = useState({ row: 5, col: 5 });
    const [finishNodePos, setFinishNodePos] = useState({ row: 15, col: 35 });

    // Chat State
    const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [chatLoading, setChatLoading] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const currentStepRef = useRef(0);
    const animationsRef = useRef<any[]>([]);
    const timeoutIdRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const logsEndRef = useRef<HTMLDivElement>(null);

    // Initial load
    useEffect(() => {
        resetArray();
        resetGrid();
    }, []);

    // Re-init grid if start/finish change (and we are in pathfinding mode to see it update immediately if not running)
    useEffect(() => {
        if (mode === 'pathfinding' && !sorting && !finished) {
            // We handle visual updates in mouse handlers, but this ensures consistency if state changes otherwise
        }
    }, [startNodePos, finishNodePos]);


    // Auto-scroll logs
    useEffect(() => {
        logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    const addLog = (message: string) => {
        setLogs(prev => [...prev, `> ${message}`]);
    };

    const resetArray = () => {
        if (sorting && !finished && !paused) {
            addLog('Cannot reset while running!');
            return;
        }

        setSorting(false);
        setPaused(false);
        setFinished(false);
        setStepCount(0);
        currentStepRef.current = 0;
        animationsRef.current = [];
        if (timeoutIdRef.current) clearTimeout(timeoutIdRef.current);

        const newArray = generateUniqueRandomArray(arraySize);
        setArray(newArray);
        addLog(`Generated new array with ${arraySize} unique elements.`);

        // Visual reset for ArrayBars
        const arrayBars = document.getElementsByClassName('array-bar') as HTMLCollectionOf<HTMLElement>;
        for (let i = 0; i < arrayBars.length; i++) {
            arrayBars[i].style.backgroundColor = PRIMARY_COLOR;
        }
    };

    // Helper: Initialize Grid
    const getInitialGrid = () => {
        const grid = [];
        for (let row = 0; row < GRID_ROWS; row++) {
            const currentRow = [];
            for (let col = 0; col < GRID_COLS; col++) {
                currentRow.push(createNode(col, row));
            }
            grid.push(currentRow);
        }
        return grid;
    };

    const createNode = (col: number, row: number) => {
        return {
            col,
            row,
            isStart: row === startNodePos.row && col === startNodePos.col,
            isFinish: row === finishNodePos.row && col === finishNodePos.col,
            distance: Infinity,
            isVisited: false,
            isWall: false,
            previousNode: null,
            totalDistance: Infinity,
            heuristic: Infinity,
        };
    };

    const clearPath = () => {
        if (sorting && !finished && !paused) return;
        setGrid(prevGrid => {
            const newGrid = prevGrid.map(row => row.map(node => ({
                ...node,
                distance: Infinity,
                isVisited: false,
                previousNode: null,
                totalDistance: Infinity,
                heuristic: Infinity,
                // Keep wall, start, finish status implicitly by strictly copying or re-evaluating?
                // We just reset BFS/Dijkstra props.
            })));
            return newGrid;
        });

        // Clear visual DOM classes
        for (let row = 0; row < GRID_ROWS; row++) {
            for (let col = 0; col < GRID_COLS; col++) {
                const node = grid[row][col];
                const nodeStr = `node-${row}-${col}`;
                const nodeEl = document.getElementById(nodeStr);
                if (nodeEl) {
                    // We must preserve wall, start, finish styling
                    const isStart = row === startNodePos.row && col === startNodePos.col;
                    const isFinish = row === finishNodePos.row && col === finishNodePos.col;
                    const isWall = node.isWall;
                    let extraClass = '';
                    if (isStart) extraClass = 'node-start';
                    else if (isFinish) extraClass = 'node-finish';
                    else if (isWall) extraClass = 'node-wall';

                    nodeEl.className = `node ${extraClass}`;
                }
            }
        }
        setFinished(false);
        setStepCount(0);
        addLog('Path cleared.');
    };

    const resetGrid = () => {
        if (sorting && !finished && !paused) return;
        setGrid(getInitialGrid());
        // Clear visual modifications
        for (let row = 0; row < GRID_ROWS; row++) {
            for (let col = 0; col < GRID_COLS; col++) {
                const nodeStr = `node-${row}-${col}`;
                const nodeEl = document.getElementById(nodeStr);
                if (nodeEl) {
                    const isStart = row === startNodePos.row && col === startNodePos.col;
                    const isFinish = row === finishNodePos.row && col === finishNodePos.col;
                    nodeEl.className = `node ${isStart ? 'node-start' : isFinish ? 'node-finish' : ''}`;
                }
            }
        }
        setSorting(false);
        setFinished(false);
        setStepCount(0);
        addLog('Board reset.');
    };

    const handleMouseDown = (row: number, col: number) => {
        if (mode !== 'pathfinding' || sorting) return;

        const isStart = row === startNodePos.row && col === startNodePos.col;
        const isFinish = row === finishNodePos.row && col === finishNodePos.col;

        if (isStart) {
            setDraggingNode('start');
            setMouseIsPressed(true);
            return;
        }
        if (isFinish) {
            setDraggingNode('finish');
            setMouseIsPressed(true);
            return;
        }

        // Prepare for wall drawing logic
        const newGrid = getNewGridWithWallToggled(grid, row, col);
        setGrid(newGrid);
        setMouseIsPressed(true);
    };

    const handleMouseEnter = (row: number, col: number) => {
        if (!mouseIsPressed || mode !== 'pathfinding' || sorting) return;

        if (draggingNode === 'start') {
            if (row === finishNodePos.row && col === finishNodePos.col) return;
            const oldStart = startNodePos;
            setStartNodePos({ row, col });

            // Update Visuals via Direct DOM for smoothness + State for logic
            setGrid(prev => {
                const newGrid = prev.map(r => r.slice());
                // Unmark old start
                newGrid[oldStart.row][oldStart.col].isStart = false;
                // Mark new start (and remove wall if it was one)
                newGrid[row][col].isStart = true;
                newGrid[row][col].isWall = false;
                return newGrid;
            });
            return;
        }

        if (draggingNode === 'finish') {
            if (row === startNodePos.row && col === startNodePos.col) return;
            const oldFinish = finishNodePos;
            setFinishNodePos({ row, col });

            setGrid(prev => {
                const newGrid = prev.map(r => r.slice());
                newGrid[oldFinish.row][oldFinish.col].isFinish = false;
                newGrid[row][col].isFinish = true;
                newGrid[row][col].isWall = false;
                return newGrid;
            });
            return;
        }

        const newGrid = getNewGridWithWallToggled(grid, row, col);
        setGrid(newGrid);
    };

    const handleMouseUp = () => {
        setMouseIsPressed(false);
        setDraggingNode(null);
    };

    const getNewGridWithWallToggled = (grid: pathfindingAlgorithms.Node[][], row: number, col: number) => {
        const newGrid = grid.slice();
        const node = newGrid[row][col];
        // Don't toggle walls on start/finish
        if (node.isStart || node.isFinish) return newGrid;

        const newNode = {
            ...node,
            isWall: !node.isWall,
        };
        newGrid[row][col] = newNode;
        return newGrid;
    };

    const handleCustomInputSubmit = () => {
        const values = customInput.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
        if (values.length > 0) {
            const validValues = values.slice(0, MAX_ARRAY_SIZE);
            setArray(validValues);
            setArraySize(validValues.length);
            addLog(`Loaded custom array with ${validValues.length} elements.`);
            setSorting(false);
            setPaused(false);
            setFinished(false);
            setStepCount(0);
            currentStepRef.current = 0;
            if (timeoutIdRef.current) clearTimeout(timeoutIdRef.current);
            const arrayBars = document.getElementsByClassName('array-bar') as HTMLCollectionOf<HTMLElement>;
            for (let i = 0; i < arrayBars.length; i++) {
                arrayBars[i].style.backgroundColor = PRIMARY_COLOR;
            }
        } else {
            addLog('Invalid custom input. Use comma-separated numbers.');
        }
    };

    const handleModeSwitch = (newMode: 'sorting' | 'searching' | 'pathfinding' | 'chat') => {
        if (sorting && !finished) return;
        setMode(newMode);
        setSorting(false);
        setPaused(false);
        setFinished(false);

        if (newMode === 'sorting') setSelectedAlgorithm('Bubble Sort');
        else if (newMode === 'searching') setSelectedAlgorithm('Linear Search');
        else if (newMode === 'pathfinding') setSelectedAlgorithm('Dijkstra');
        else if (newMode === 'chat') {
            addLog('Switched to AI Chat Mode.');
            return;
        }

        addLog(`Switched to ${newMode.charAt(0).toUpperCase() + newMode.slice(1)} Mode.`);
        resetArray();
        if (newMode === 'pathfinding') resetGrid();
    };

    const handleAlgorithmSelect = (algorithmName: string) => {
        if (sorting && !finished) return;
        setSelectedAlgorithm(algorithmName);
        addLog(`Selected algorithm: ${algorithmName}`);
        setFinished(false);
        setStepCount(0);
        currentStepRef.current = 0;

        if (mode !== 'pathfinding') {
            const arrayBars = document.getElementsByClassName('array-bar') as HTMLCollectionOf<HTMLElement>;
            for (let i = 0; i < arrayBars.length; i++) {
                arrayBars[i].style.backgroundColor = PRIMARY_COLOR;
            }
        } else {
            // Light Reset for grid visuals (keep walls)
            const cleanGrid = [...grid];
            for (let r = 0; r < grid.length; r++) {
                for (let c = 0; c < grid[0].length; c++) {
                    const node = cleanGrid[r][c];
                    const nodeStr = `node-${r}-${c}`;
                    const el = document.getElementById(nodeStr);
                    if (el) {
                        el.className = `node ${node.isStart ? 'node-start' : node.isFinish ? 'node-finish' : node.isWall ? 'node-wall' : ''}`;
                    }
                }
            }
        }
    };

    const startProcess = () => {
        if (sorting) return;

        setSorting(true);
        setPaused(false);
        setFinished(false);
        setStepCount(0);
        currentStepRef.current = 0;
        addLog(`Starting ${selectedAlgorithm}...`);

        if (mode === 'sorting') {
            startSorting();
        } else if (mode === 'searching') {
            startSearching();
        } else {
            startPathfinding();
        }
    };

    const startSorting = () => {
        let animations: sortingAlgorithms.Animation[] = [];
        switch (selectedAlgorithm) {
            case 'Bubble Sort': animations = sortingAlgorithms.getBubbleSortAnimations(array); break;
            case 'Selection Sort': animations = sortingAlgorithms.getSelectionSortAnimations(array); break;
            case 'Insertion Sort': animations = sortingAlgorithms.getInsertionSortAnimations(array); break;
            case 'Merge Sort': animations = sortingAlgorithms.getMergeSortAnimations(array); break;
            case 'Quick Sort': animations = sortingAlgorithms.getQuickSortAnimations(array); break;
            case 'Heap Sort': animations = sortingAlgorithms.getHeapSortAnimations(array); break;
            case 'Shell Sort': animations = sortingAlgorithms.getShellSortAnimations(array); break;
            case 'Cocktail Sort': animations = sortingAlgorithms.getCocktailSortAnimations(array); break;
            case 'Gnome Sort': animations = sortingAlgorithms.getGnomeSortAnimations(array); break;
            case 'Comb Sort': animations = sortingAlgorithms.getCombSortAnimations(array); break;
            default: break;
        }
        animationsRef.current = animations;
        animateStep();
    }

    const startSearching = () => {
        const target = parseInt(targetValue);
        if (isNaN(target)) {
            addLog('Error: Please enter a valid Target Value.');
            setSorting(false);
            return;
        }

        // 1. Reset Colors First
        const arrayBars = document.getElementsByClassName('array-bar') as HTMLCollectionOf<HTMLElement>;
        for (let i = 0; i < arrayBars.length; i++) {
            arrayBars[i].style.backgroundColor = PRIMARY_COLOR;
        }

        // 2. Determine if we need to sort
        const requiresSorted = ['Binary Search', 'Jump Search', 'Interpolation Search', 'Exponential Search'].includes(selectedAlgorithm);
        let currentArray = [...array];

        if (requiresSorted) {
            currentArray.sort((a, b) => a - b);
            setArray(currentArray);
            addLog('Array auto-sorted for this algorithm.');
        }

        // 3. Generate Animations & Start (with delay to allow React to render sorted array if needed)
        setTimeout(() => {
            let animations: searchingAlgorithms.SearchAnimation[] = [];
            switch (selectedAlgorithm) {
                case 'Linear Search':
                    animations = searchingAlgorithms.getLinearSearchAnimations(currentArray, target);
                    break;
                case 'Binary Search':
                    animations = searchingAlgorithms.getBinarySearchAnimations(currentArray, target);
                    break;
                case 'Jump Search':
                    animations = searchingAlgorithms.getJumpSearchAnimations(currentArray, target);
                    break;
                case 'Interpolation Search':
                    animations = searchingAlgorithms.getInterpolationSearchAnimations(currentArray, target);
                    break;
                case 'Exponential Search':
                    animations = searchingAlgorithms.getExponentialSearchAnimations(currentArray, target);
                    break;
                default: break;
            }

            if (animations.length === 0) {
                addLog(`Target ${target} not found.`);
                setSorting(false);
                setFinished(true);
                return;
            }

            animationsRef.current = animations;
            animateSearchStep();
        }, requiresSorted ? 200 : 0); // Give React time to render if we sorted
    }

    const startPathfinding = () => {
        // Reset distances
        const cleanGrid = grid.map(row => row.map(node => ({ ...node, distance: Infinity, isVisited: false, previousNode: null, totalDistance: Infinity, heuristic: Infinity })));

        let startNode = cleanGrid[startNodePos.row][startNodePos.col];
        let finishNode = cleanGrid[finishNodePos.row][finishNodePos.col];

        // Ensure they are marked correctly in this clean grid
        startNode.isStart = true;
        startNode.distance = 0;
        finishNode.isFinish = true;

        let resultNodes: pathfindingAlgorithms.Node[] = [];


        switch (selectedAlgorithm) {
            case 'Dijkstra': resultNodes = pathfindingAlgorithms.dijkstra(cleanGrid, startNode, finishNode); break;
            case 'A* Search': resultNodes = pathfindingAlgorithms.aStar(cleanGrid, startNode, finishNode); break;
            case 'BFS': resultNodes = pathfindingAlgorithms.bfs(cleanGrid, startNode, finishNode); break;
            case 'DFS': resultNodes = pathfindingAlgorithms.dfs(cleanGrid, startNode, finishNode); break;
            default: break;
        }

        // Check for failure
        // If finishNode has no previousNode (and it's not the startNode, though distance 0 check handles that generally if unique)
        // With current algo logic, we update objects in cleanGrid.
        // cleanGrid is what contains the state after algo run.
        if (!finishNode.previousNode && startNode !== finishNode) {
            animatePathfinding(resultNodes, []);
            // We pass empty shortest path, animatePathfinding will see it and just finish.
            // But we need to log it.
            setTimeout(() => {
                addLog(`❌ Failure: Path unreachable!`);
            }, (101 - animationSpeed) / 2 * resultNodes.length);
            return;
        }

        const nodesInShortestPathOrder = pathfindingAlgorithms.getNodesInShortestPathOrder(finishNode);
        animatePathfinding(resultNodes, nodesInShortestPathOrder);
    };

    const generateMaze = () => {
        if (mode !== 'pathfinding' || sorting) return;

        // 1. Reset Board Logic
        const baseGrid = getInitialGrid(); // uses current Start/Finish pos

        // 2. Compute Walls
        const walls = pathfindingAlgorithms.getRecursiveDivisionMaze(baseGrid);

        // 3. Animate Walls
        animateMaze(walls);
    };

    const animateMaze = (walls: pathfindingAlgorithms.Node[]) => {
        setSorting(true);
        const speed = 10;

        for (let i = 0; i < walls.length; i++) {
            const wall = walls[i];
            const { row, col } = wall;
            setTimeout(() => {
                const nodeStr = `node-${row}-${col}`;
                const el = document.getElementById(nodeStr);
                if (el) {
                    el.className = 'node node-wall';
                }
                if (i === walls.length - 1) {
                    setGrid(prevGrid => {
                        const newGrid = prevGrid.map(row => row.map(node => ({ ...node })));
                        walls.forEach(w => {
                            if (!newGrid[w.row][w.col].isStart && !newGrid[w.row][w.col].isFinish) {
                                newGrid[w.row][w.col].isWall = true;
                            }
                        });
                        return newGrid;
                    });
                    setSorting(false);
                    addLog('Maze generated.');
                }
            }, i * speed);
        }
    };

    const togglePause = () => {
        if (!sorting || finished) return;

        if (paused) {
            setPaused(false);
            addLog('Resuming...');
            if (mode === 'sorting') animateStep();
            else if (mode === 'searching') animateSearchStep();
        } else {
            setPaused(true);
            addLog('Paused.');
            if (timeoutIdRef.current) clearTimeout(timeoutIdRef.current);
        }
    };

    const animateStep = () => {
        if (currentStepRef.current >= animationsRef.current.length) {
            setSorting(false);
            setFinished(true);
            addLog(`${selectedAlgorithm} Finished! Total steps: ${animationsRef.current.length}`);
            if (timeoutIdRef.current) clearTimeout(timeoutIdRef.current);
            return;
        }

        const arrayBars = document.getElementsByClassName('array-bar') as HTMLCollectionOf<HTMLElement>;
        const animation = animationsRef.current[currentStepRef.current];
        const [barOneIdx, barTwoOrVal, type] = animation;

        const isColorChange = type === 0;
        const isSwap = type === 1;
        const isOverwrite = type === 2;

        if (isColorChange) {
            const barOneStyle = arrayBars[barOneIdx].style;
            const barTwoStyle = arrayBars[barTwoOrVal].style;
            barOneStyle.backgroundColor = SECONDARY_COLOR;
            barTwoStyle.backgroundColor = SECONDARY_COLOR;

            setTimeout(() => {
                if (arrayBars[barOneIdx]) arrayBars[barOneIdx].style.backgroundColor = PRIMARY_COLOR;
                if (arrayBars[barTwoOrVal]) arrayBars[barTwoOrVal].style.backgroundColor = PRIMARY_COLOR;
            }, Math.max(1, 101 - animationSpeed) * 0.8);

        } else if (isSwap) {
            if (arrayBars[barOneIdx] && arrayBars[barTwoOrVal]) {
                const barOneStyle = arrayBars[barOneIdx].style;
                const barTwoStyle = arrayBars[barTwoOrVal].style;
                const tempHeight = barOneStyle.height;
                barOneStyle.height = barTwoStyle.height;
                barTwoStyle.height = tempHeight;
            }
        } else if (isOverwrite) {
            if (arrayBars[barOneIdx]) {
                const barOneStyle = arrayBars[barOneIdx].style;
                barOneStyle.height = `${barTwoOrVal}px`;
            }
        }

        currentStepRef.current++;
        setStepCount(prev => prev + 1);
        const delay = Math.max(1, 101 - animationSpeed);
        timeoutIdRef.current = setTimeout(animateStep, delay);
    };

    const animateSearchStep = () => {
        if (currentStepRef.current >= animationsRef.current.length) {
            setSorting(false);
            setFinished(true);
            addLog(`${selectedAlgorithm} Finished!`);
            if (timeoutIdRef.current) clearTimeout(timeoutIdRef.current);
            return;
        }

        const arrayBars = document.getElementsByClassName('array-bar') as HTMLCollectionOf<HTMLElement>;
        const animation = animationsRef.current[currentStepRef.current];
        const [idx, type] = animation;

        if (arrayBars[idx]) {
            if (type === 'compare') {
                arrayBars[idx].style.backgroundColor = SECONDARY_COLOR;
                setTimeout(() => {
                    if (arrayBars[idx].style.backgroundColor !== 'rgb(0, 255, 255)' && arrayBars[idx].style.backgroundColor !== '#00ffff') {
                        arrayBars[idx].style.backgroundColor = PRIMARY_COLOR;
                    }
                }, Math.max(1, 101 - animationSpeed) * 0.8);
            } else if (type === 'found') {
                arrayBars[idx].style.backgroundColor = SUCCESS_COLOR;
                addLog(`Found target at index ${idx}!`);
            }
        }

        currentStepRef.current++;
        setStepCount(prev => prev + 1);
        const delay = Math.max(1, 101 - animationSpeed) * 2;
        timeoutIdRef.current = setTimeout(animateSearchStep, delay);
    };

    const animatePathfinding = (visitedNodesInOrder: pathfindingAlgorithms.Node[], nodesInShortestPathOrder: pathfindingAlgorithms.Node[]) => {
        // Turbo speed: 100 on slider = 0.5ms delay (instant)
        // 1 on slider = 50ms delay
        const speedMultiplier = (101 - animationSpeed) / 2;

        for (let i = 0; i <= visitedNodesInOrder.length; i++) {
            if (i === visitedNodesInOrder.length) {
                setTimeout(() => {
                    if (nodesInShortestPathOrder.length > 0) {
                        animateShortestPath(nodesInShortestPathOrder);
                    } else {
                        // No path found - finish animation
                        setSorting(false);
                        setFinished(true);
                    }
                }, speedMultiplier * i);
                return;
            }
            setTimeout(() => {
                const node = visitedNodesInOrder[i];
                if (node && !node.isStart && !node.isFinish) {
                    const nodeStr = `node-${node.row}-${node.col}`;
                    const element = document.getElementById(nodeStr);
                    if (element) {
                        element.className = 'node node-visited';
                    }
                }
            }, speedMultiplier * i);
        }
    };

    const animateShortestPath = (nodesInShortestPathOrder: pathfindingAlgorithms.Node[]) => {
        const speedMultiplier = (101 - animationSpeed) / 2;

        for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
            setTimeout(() => {
                const node = nodesInShortestPathOrder[i];
                if (node && !node.isStart && !node.isFinish) {
                    const nodeStr = `node-${node.row}-${node.col}`;
                    const element = document.getElementById(nodeStr);
                    if (element) {
                        element.className = 'node node-shortest-path';
                    }
                }
                if (i === nodesInShortestPathOrder.length - 1) {
                    setSorting(false);
                    setFinished(true);
                    addLog('Path found!');
                }
            }, speedMultiplier * i * 2);
        }
    };

    // AI Chat Functions
    const sendChatMessage = async () => {
        if (!chatInput.trim() || chatLoading) return;

        const userMessage = chatInput.trim();
        setChatInput('');
        setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setChatLoading(true);

        try {
            const response = await fetch('https://open-ai21.p.rapidapi.com/conversationllama', {
                method: 'POST',
                headers: {
                    'x-rapidapi-key': '806c689a62msh720d3fe20af8ed8p152e58jsn536f89263103',
                    'x-rapidapi-host': 'open-ai21.p.rapidapi.com',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    messages: [
                        ...chatMessages.map(msg => ({
                            role: msg.role,
                            content: msg.content
                        })),
                        { role: 'user', content: userMessage }
                    ],
                    web_access: false
                })
            });

            const data = await response.json();
            console.log('API Response:', data);

            // Try multiple possible response formats
            let aiResponse = data.GPT || data.result || data.response || data.message || data.content;

            if (typeof data === 'string') {
                aiResponse = data;
            }

            if (!aiResponse && typeof data === 'object') {
                console.error('Unexpected API response format:', data);
                aiResponse = `Debug: API returned ${JSON.stringify(data).substring(0, 200)}`;
            }

            if (aiResponse) {
                setChatMessages(prev => [...prev, { role: 'assistant', content: aiResponse }]);
            } else {
                setChatMessages(prev => [...prev, { role: 'assistant', content: 'No response from AI. Check browser console for details.' }]);
            }
        } catch (error) {
            console.error('Chat error:', error);
            setChatMessages(prev => [...prev, { role: 'assistant', content: `Error: ${error instanceof Error ? error.message : 'Connection failed'}` }]);
        } finally {
            setChatLoading(false);
        }
    };

    const clearChat = () => {
        setChatMessages([]);
        setChatInput('');
    };


    const complexity = COMPLEXITY_DATA[selectedAlgorithm] || {};
    const sortingAlgos = ['Bubble Sort', 'Selection Sort', 'Insertion Sort', 'Merge Sort', 'Quick Sort', 'Heap Sort', 'Shell Sort', 'Cocktail Sort', 'Gnome Sort', 'Comb Sort'];
    const searchingAlgos = ['Linear Search', 'Binary Search', 'Jump Search', 'Interpolation Search', 'Exponential Search'];
    const pathfindingAlgos = ['Dijkstra', 'A* Search', 'BFS', 'DFS'];

    let currentList = mode === 'sorting' ? sortingAlgos : mode === 'searching' ? searchingAlgos : pathfindingAlgos;

    return (
        <div className="dashboard-container">
            {/* Header */}
            <div className="dashboard-header">
                <div className="logo-section">
                    <span className="logo-icon">✨</span>
                    <h1 className="logo-text">Algo Visualizer</h1>
                </div>

                {/* Mode Switcher - Tabs */}
                <div className="mode-tabs">
                    <button
                        className={`tab-btn ${mode === 'sorting' ? 'active' : ''}`}
                        onClick={() => handleModeSwitch('sorting')}
                    >
                        Sorting
                    </button>
                    <button
                        className={`tab-btn ${mode === 'searching' ? 'active' : ''}`}
                        onClick={() => handleModeSwitch('searching')}
                    >
                        Searching
                    </button>
                    <button
                        className={`tab-btn ${mode === 'pathfinding' ? 'active' : ''}`}
                        onClick={() => handleModeSwitch('pathfinding')}
                    >
                        Pathfinding
                    </button>
                    <button
                        className={`tab-btn ${mode === 'chat' ? 'active' : ''}`}
                        onClick={() => handleModeSwitch('chat')}
                    >
                        💬 AI Chat
                    </button>
                </div>

                <div className="top-controls">
                    {!sorting || finished ? (
                        <button onClick={startProcess} className="btn-control btn-play" disabled={finished}>
                            ▶ {mode === 'sorting' ? 'Sort' : mode === 'searching' ? 'Finding' : 'Pathfind'}
                        </button>
                    ) : (
                        <button onClick={togglePause} className="btn-control btn-pause">
                            {paused ? '▶ Resume' : '⏸ Pause'}
                        </button>
                    )}
                    {mode === 'pathfinding' && (
                        <>
                            <button onClick={generateMaze} className="btn-control" style={{ background: '#e11d48', color: 'white' }}>
                                🧩 Maze
                            </button>
                            <button onClick={clearPath} className="btn-control" style={{ background: '#9333ea', color: 'white' }}>
                                🧹 Path
                            </button>
                        </>
                    )}
                    <button onClick={mode === 'pathfinding' ? resetGrid : resetArray} className="btn-control btn-reset">
                        {mode === 'pathfinding' ? '🗑️ Board' : '↺ Reset'}
                    </button>
                </div>
            </div>

            {/* Main Grid Layout */}
            <div className="dashboard-grid">
                {/* Sidebar: Algos */}
                <div className="sidebar-panel">
                    <h3>Algorithms</h3>
                    <div className="algo-list">
                        {currentList.map(algo => (
                            <button
                                key={algo}
                                onClick={() => handleAlgorithmSelect(algo)}
                                className={`algo-btn ${selectedAlgorithm === algo ? 'active' : ''}`}
                                disabled={sorting && !finished}
                            >
                                {algo}
                            </button>
                        ))}
                    </div>

                    {/* Complexity Info */}
                    <div className="complexity-panel">
                        <h3>{selectedAlgorithm}</h3>
                        <p className="description">{complexity.description}</p>
                        <div className="complexity-stats">
                            <div className="stat-row">
                                <span className="label">🕒 Time:</span>
                                <span className="val">{complexity.average}</span>
                            </div>
                            <div className="stat-row">
                                <span className="label">💾 Space:</span>
                                <span className="val">{complexity.space}</span>
                            </div>
                            <div className="stat-row">
                                <span className="label">🔥 Worst:</span>
                                <span className="val worst">{complexity.worst}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Visualizer Area */}
                <div className="main-panel">
                    <div className="visualizer-controls-bar">
                        <div className="slider-control">
                            <label>⚡ Speed</label>
                            <input
                                type="range"
                                min={MIN_SPEED}
                                max={MAX_SPEED}
                                value={animationSpeed}
                                onChange={(e) => setAnimationSpeed(Number(e.target.value))}
                            />
                        </div>
                        {mode !== 'pathfinding' && (
                            <div className="slider-control">
                                <label>📊 Size</label>
                                <input
                                    type="range"
                                    min={MIN_ARRAY_SIZE}
                                    max={MAX_ARRAY_SIZE}
                                    value={arraySize}
                                    onChange={(e) => {
                                        const newSize = Number(e.target.value);
                                        setArraySize(newSize);
                                        if (!sorting && !paused && !finished) {
                                            const newArray = generateUniqueRandomArray(newSize);
                                            setArray(newArray);
                                            addLog(`Resized array to ${newSize} unique elements.`);
                                        }
                                    }}
                                    disabled={sorting && !finished}
                                />
                            </div>
                        )}

                        {/* Search Target Input */}
                        {mode === 'searching' && (
                            <div className="slider-control" style={{ marginLeft: '10px' }}>
                                <label>🎯 Target</label>
                                <input
                                    type="number"
                                    value={targetValue}
                                    onChange={(e) => setTargetValue(e.target.value)}
                                    placeholder="#"
                                    style={{ width: '60px', padding: '5px', borderRadius: '4px', border: 'none' }}
                                />
                            </div>
                        )}

                        {mode !== 'pathfinding' && (
                            <div className="custom-input-toggle">
                                <button className="btn-small" onClick={() => setShowCustomInput(!showCustomInput)}>
                                    {showCustomInput ? 'Hide Input' : 'Custom Input'}
                                </button>
                            </div>
                        )}
                    </div>

                    {showCustomInput && mode !== 'pathfinding' && (
                        <div className="custom-input-bar">
                            <input
                                type="text"
                                placeholder="e.g. 100, 250, 50, 300..."
                                value={customInput}
                                onChange={(e) => setCustomInput(e.target.value)}
                            />
                            <button onClick={handleCustomInputSubmit}>Load</button>
                        </div>
                    )}

                    {mode === 'chat' ? (
                        /* AI Chat UI */
                        <div className="chat-container">
                            <div className="chat-messages">
                                {chatMessages.length === 0 && (
                                    <div className="chat-welcome">
                                        <h2>💬 AI Chat Assistant</h2>
                                        <p>Ask me anything about algorithms, data structures, or programming!</p>
                                    </div>
                                )}
                                {chatMessages.map((msg, idx) => (
                                    <div key={idx} className={`chat-message chat-${msg.role}`}>
                                        <div className="chat-message-content">
                                            <strong>{msg.role === 'user' ? 'You' : 'AI'}:</strong> {msg.content}
                                        </div>
                                    </div>
                                ))}
                                {chatLoading && (
                                    <div className="chat-message chat-assistant">
                                        <div className="chat-message-content">
                                            <strong>AI:</strong> <span className="typing-indicator">Thinking...</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="chat-input-area">
                                <input
                                    type="text"
                                    className="chat-input"
                                    value={chatInput}
                                    onChange={(e) => setChatInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                                    placeholder="Type your message..."
                                    disabled={chatLoading}
                                />
                                <button
                                    className="btn-control btn-play"
                                    onClick={sendChatMessage}
                                    disabled={chatLoading || !chatInput.trim()}
                                >
                                    Send
                                </button>
                                <button
                                    className="btn-control btn-reset"
                                    onClick={clearChat}
                                    disabled={chatMessages.length === 0}
                                >
                                    Clear
                                </button>
                            </div>
                        </div>
                    ) : mode !== 'pathfinding' ? (
                        <div className="array-stage" ref={containerRef}>
                            {array.map((value, idx) => (
                                <div
                                    className="array-bar"
                                    key={idx}
                                    style={{
                                        height: `${Math.min(value, 350)}px`,
                                        backgroundColor: PRIMARY_COLOR,
                                        width: `${Math.max(2, 600 / arraySize)}px`
                                    }}
                                ></div>
                            ))}
                        </div>
                    ) : (
                        /* Pathfinding Grid */
                        <div
                            className="grid-stage"
                            onMouseLeave={handleMouseUp}
                        >
                            {grid.map((row, rowIdx) => (
                                <div key={rowIdx} className="grid-row">
                                    {row.map((node, nodeIdx) => {
                                        const { row, col, isFinish, isStart, isWall } = node;
                                        // Visual Class Logic
                                        // Start/Finish take precedence over Wall
                                        // But we need to use state positions for Start/Finish to be robust?
                                        // No, node properties are synced.
                                        const extraClass = isFinish
                                            ? 'node-finish'
                                            : isStart
                                                ? 'node-start'
                                                : isWall
                                                    ? 'node-wall'
                                                    : '';
                                        return (
                                            <div
                                                id={`node-${row}-${col}`}
                                                key={nodeIdx}
                                                className={`node ${extraClass}`}
                                                onMouseDown={() => handleMouseDown(row, col)}
                                                onMouseEnter={() => handleMouseEnter(row, col)}
                                                onMouseUp={() => handleMouseUp()}
                                            ></div>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Bottom Panel: Code & Terminal */}
                <div className="bottom-panel">
                    <div className="code-view">
                        <div className="panel-header">🐍 Python Code</div>
                        <pre>
                            <code>{complexity.pseudocode || '// Select an algorithm'}</code>
                        </pre>
                    </div>
                    <div className="terminal-view">
                        <div className="panel-header">💻 Terminal</div>
                        <div className="logs-container">
                            {logs.map((log, i) => <div key={i} className="log-line">{log}</div>)}
                            <div ref={logsEndRef} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function randomIntFromInterval(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1) + min);
}

// Generate array of unique random values
function generateUniqueRandomArray(size: number, min: number = 10, max: number = 500): number[] {
    // If size exceeds range, we can't guarantee uniqueness, so just generate random values
    if (size > (max - min + 1)) {
        const array = [];
        for (let i = 0; i < size; i++) {
            array.push(randomIntFromInterval(min, max));
        }
        return array;
    }

    // Create array with all possible values in range
    const allValues: number[] = [];
    for (let i = min; i <= max; i++) {
        allValues.push(i);
    }

    // Fisher-Yates shuffle and take first 'size' elements
    for (let i = allValues.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allValues[i], allValues[j]] = [allValues[j], allValues[i]];
    }

    return allValues.slice(0, size);
}
