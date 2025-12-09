export interface AlgoComplexity {
  name: string;
  best: string;
  average: string;
  worst: string;
  space: string;
  description: string;
  pseudocode: string;
}

export const COMPLEXITY_DATA: Record<string, AlgoComplexity> = {
  'Bubble Sort': {
    name: 'Bubble Sort',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    description: 'Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.',
    pseudocode: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        for j in range(0, n-i-1):
            if arr[j] > arr[j+1]:
                arr[j], arr[j+1] = arr[j+1], arr[j]
`
  },
  'Selection Sort': {
    name: 'Selection Sort',
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    description: 'Divides the input list into two parts: a sorted sublist of items which is built up from left to right...',
    pseudocode: `def selection_sort(arr):
    for i in range(len(arr)):
        min_idx = i
        for j in range(i+1, len(arr)):
            if arr[j] < arr[min_idx]:
                min_idx = j
        arr[i], arr[min_idx] = arr[min_idx], arr[i]
`
  },
  'Insertion Sort': {
    name: 'Insertion Sort',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    description: 'Builds the final sorted array (or list) one item at a time. Efficient for small data sets.',
    pseudocode: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i-1
        while j >= 0 and key < arr[j] :
                arr[j+1] = arr[j]
                j -= 1
        arr[j+1] = key
`
  },
  'Merge Sort': {
    name: 'Merge Sort',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    description: 'Divide and conquer algorithm that divides the input array into two halves, calls itself for the two halves, and then merges the two sorted halves.',
    pseudocode: `def merge_sort(arr):
    if len(arr) > 1:
        mid = len(arr)//2
        L = arr[:mid]
        R = arr[mid:]
        merge_sort(L)
        merge_sort(R)
        # ... merge logic ...
`
  },
  'Quick Sort': {
    name: 'Quick Sort',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n)',
    description: 'Picks an element as pivot and partitions the given array around the picked pivot.',
    pseudocode: `def quick_sort(arr, low, high):
    if low < high:
        pi = partition(arr, low, high)
        quick_sort(arr, low, pi-1)
        quick_sort(arr, pi+1, high)
`
  },
  'Heap Sort': {
    name: 'Heap Sort',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
    description: 'Comparison-based sorting technique based on Binary Heap data structure.',
    pseudocode: `def heap_sort(arr):
    n = len(arr)
    # Build max heap
    for i in range(n//2 - 1, -1, -1):
        heapify(arr, n, i)
    # Extract elements
    for i in range(n-1, 0, -1):
        arr[i], arr[0] = arr[0], arr[i]
        heapify(arr, i, 0)
`
  },
  'Shell Sort': {
    name: 'Shell Sort',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(1)',
    description: 'Optimization of Insertion Sort that allows the exchange of items that are far apart.',
    pseudocode: `def shell_sort(arr):
    n = len(arr)
    gap = n//2
    while gap > 0:
        for i in range(gap,n):
            temp = arr[i]
            j = i
            while j >= gap and arr[j-gap] > temp:
                arr[j] = arr[j-gap]
                j -= gap
            arr[j] = temp
        gap //= 2
`
  },
  'Cocktail Sort': {
    name: 'Cocktail Sort',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    description: 'Variation of Bubble Sort that traverses the list in both directions.',
    pseudocode: `def cocktail_sort(a):
    n = len(a)
    swapped = True
    start = 0
    end = n-1
    while (swapped == True):
        swapped = False
        for i in range (start, end):
            if (a[i] > a[i+1]):
                a[i], a[i+1] = a[i+1], a[i]
                swapped = True
        if (swapped == False): break
        swapped = False
        end = end-1
        for i in range(end-1, start-1, -1):
            if (a[i] > a[i+1]):
                a[i], a[i+1] = a[i+1], a[i]
                swapped = True
        start = start+1
`
  },
  'Gnome Sort': {
    name: 'Gnome Sort',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    description: 'A sorting algorithm which is similar to insertion sort, dealing with one item at a time and getting it to the proper place.',
    pseudocode: `def gnome_sort(arr):
    index = 0
    while index < len(arr):
        if index == 0:
            index = index + 1
        if arr[index] >= arr[index - 1]:
            index = index + 1
        else:
            arr[index], arr[index-1] = arr[index-1], arr[index]
            index = index - 1
`
  },
  'Comb Sort': {
    name: 'Comb Sort',
    best: 'O(n log n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    description: 'Improves on Bubble Sort by using a gap larger than 1. The gap starts large and shrinks by a factor of 1.3.',
    pseudocode: `def comb_sort(arr):
    gap = len(arr)
    shrink = 1.3
    sorted = False
    while not sorted:
        gap = int(gap / shrink)
        if gap <= 1:
            gap = 1
            sorted = True
        i = 0
        while i + gap < len(arr):
            if arr[i] > arr[i + gap]:
                arr[i], arr[i + gap] = arr[i + gap], arr[i]
                sorted = False
            i += 1
`
  },
  'Interpolation Search': {
    name: 'Interpolation Search',
    best: 'O(1)',
    average: 'O(log(log n))',
    worst: 'O(n)',
    space: 'O(1)',
    description: 'Improved variant of binary search that probes the position of target based on value, working best on uniformly distributed sorted arrays.',
    pseudocode: `def interpolation_search(arr, x):
    lo = 0
    hi = len(arr) - 1
    while lo <= hi and x >= arr[lo] and x <= arr[hi]:
        if lo == hi:
            if arr[lo] == x: return lo
            return -1
        pos = lo + int(((hi - lo) / (arr[hi] - arr[lo])) * (x - arr[lo]))
        if arr[pos] == x:
            return pos
        if arr[pos] < x:
            lo = pos + 1
        else:
            hi = pos - 1
    return -1
`
  },
  'Exponential Search': {
    name: 'Exponential Search',
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(1)',
    description: 'Finds range where element is present by doubling index, then performs binary search within that range.',
    pseudocode: `def exponential_search(arr, x):
    if arr[0] == x: return 0
    i = 1
    while i < len(arr) and arr[i] <= x:
        i = i * 2
    return binary_search(arr, i / 2, min(i, len(arr) - 1), x)
`
  },
  'Dijkstra': {
    name: 'Dijkstra Algorithm',
    best: 'O(E + V log V)',
    average: 'O(E + V log V)',
    worst: 'O(E + V log V)',
    space: 'O(V)',
    description: 'Finds the shortest path between nodes in a graph, valid for non-negative edge weights.',
    pseudocode: `def dijkstra(graph, start):
    dist = {node: float('inf') for node in graph}
    dist[start] = 0
    pq = [(0, start)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]: continue
        for v, weight in graph[u]:
            if dist[u] + weight < dist[v]:
                dist[v] = dist[u] + weight
                heapq.heappush(pq, (dist[v], v))
`
  },
  'A* Search': {
    name: 'A* Search',
    best: 'O(E)',
    average: 'O(E)',
    worst: 'O(b^d)',
    space: 'O(V)',
    description: 'Extension of Dijkstra that uses a heuristic to guide the search towards the goal.',
    pseudocode: `def a_star(graph, start, goal):
    open_set = {start}
    g_score = {start: 0}
    f_score = {start: heuristic(start, goal)}
    while open_set:
        current = min(open_set, key=lambda x: f_score[x])
        if current == goal: return reconstruct_path(current)
        open_set.remove(current)
        for neighbor in graph[current]:
            # ... update scores ...
`
  },
  'BFS': {
    name: 'Breadth-First Search',
    best: 'O(V + E)',
    average: 'O(V + E)',
    worst: 'O(V + E)',
    space: 'O(V)',
    description: 'Explores the neighbor nodes first, before moving to the next level neighbors. Guarantees shortest path in unweighted graphs.',
    pseudocode: `def bfs(graph, start):
    visited = {start}
    queue = [start]
    while queue:
        vertex = queue.pop(0)
        for neighbor in graph[vertex]:
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)
`
  },
  'DFS': {
    name: 'Depth-First Search',
    best: 'O(V + E)',
    average: 'O(V + E)',
    worst: 'O(V + E)',
    space: 'O(V)',
    description: 'Explores as far as possible along each branch before backtracking. Does not guarantee shortest path.',
    pseudocode: `def dfs(graph, start, visited=None):
    if visited is None: visited = set()
    visited.add(start)
    for next in graph[start] - visited:
        dfs(graph, next, visited)
    return visited
`
  }
};
