// Verified Official Reference Links & Experience-Calibrated Interview Content
// All external links point strictly to official documentation and primary sources.

window.INTERVIEW_DATA = {
  experienceLevels: [
    {
      id: "0-2",
      label: "0–2 Yrs",
      title: "SDE-1 / Fresher & Early Career",
      focusSummary: "Heavy focus on clean DSA fundamentals, bug-free coding speed, basic OOP/SOLID principles, and clear communication of edge cases.",
      weights: { oa: 30, dsa: 40, lld: 15, hld: 5, bar: 10 },
      expectations: {
        oa: "Solve 2 medium/easy problems cleanly with edge-case checks (empty, single, max bounds).",
        dsa: "Master core patterns (HashMap, Sliding Window, Monotonic Stack). Explain time & space complexity clearly.",
        lld: "Clean class structure, encapsulation, enums, and readable runnable code without over-engineering.",
        hld: "High-level awareness of APIs, SQL vs NoSQL, and caching (usually light or optional at 0–2 Yrs).",
        bar: "Ownership of projects, learning agility, debugging discipline, and collaboration."
      }
    },
    {
      id: "3-6",
      label: "3–6 Yrs",
      title: "SDE-2 / Senior Engineer",
      focusSummary: "Balanced bar across Medium/Hard DSA, extensible Machine Coding (SOLID + Design Patterns), and practical HLD with caching, queues, and DB schema.",
      weights: { oa: 15, dsa: 30, lld: 25, hld: 20, bar: 10 },
      expectations: {
        oa: "Fast optimal O(N) / O(N log N) solutions with zero performance timeouts on 10^5 inputs.",
        dsa: "Recognize hidden patterns (Monotonic Stack, Variable Sliding Window) and code cleanly on first pass.",
        lld: "Apply Strategy/State/Factory patterns, handle concurrency/stock locking, and keep modules extensible.",
        hld: "Design end-to-end APIs, DB schemas, Push vs Pull trade-offs, Redis caching, and Kafka async queues.",
        bar: "Deep dive on a production system you owned, handling live outages, and resolving design trade-offs."
      }
    },
    {
      id: "7-10",
      label: "7–10 Yrs",
      title: "Staff Engineer / Tech Lead",
      focusSummary: "High bar on HLD scalability, fault tolerance, sharding, LLD concurrency & extensibility, and cross-team technical leadership.",
      weights: { oa: 10, dsa: 20, lld: 25, hld: 30, bar: 15 },
      expectations: {
        oa: "Quickly eliminate suboptimal approaches and prove amortized O(N) bounds.",
        dsa: "Clean, maintainable code with clear invariants and production-grade edge-case handling.",
        lld: "Design for multi-team extensibility, thread safety, idempotency, and clean domain boundaries.",
        hld: "Capacity estimation, sharding keys, backpressure, multi-region failover, and consistency models.",
        bar: "Driving architectural alignment across teams, leading P0 incident command, and mentoring seniors."
      }
    },
    {
      id: "11+",
      label: "11+ Yrs",
      title: "Principal Architect / Engineering Manager",
      focusSummary: "Executive-level HLD & legacy modernization, organizational & incident leadership, pragmatic LLD governance, and high-ROI DSA pattern fluency.",
      weights: { oa: 10, dsa: 15, lld: 15, hld: 30, bar: 30 },
      expectations: {
        oa: "Verify constraints immediately, avoid overflow/off-by-one bugs, and prioritize clean O(N log N) or O(N) logic.",
        dsa: "Communicate the invariant and trade-offs concisely before coding.",
        lld: "Focus on domain modeling, clean interfaces, observability hooks, and avoiding premature abstraction.",
        hld: "Cost vs reliability trade-offs, SLOs/error budgets, legacy migration strategies (Strangler Fig), and security.",
        bar: "Multi-team architecture ownership, blameless postmortems (Google SRE), executive communication, and hiring/growing teams."
      }
    }
  ],

  round1OA: {
    coding: [
      {
        id: "oa-merge-intervals",
        title: "Merge Overlapping Intervals",
        difficulty: "Medium",
        levels: ["0-2", "3-6", "7-10", "11+"],
        pattern: "Sorting & Greedy",
        sourceName: "LeetCode #56 (Official)",
        sourceUrl: "https://leetcode.com/problems/merge-intervals/",
        description: "Given an array of intervals where intervals[i] = [start_i, end_i], merge all overlapping intervals and return an array of the non-overlapping intervals that cover all the intervals in the input.",
        intuition: "Sort intervals by start time first. Then iterate once: if the current interval overlaps with the last merged interval (current.start <= last.end), extend last.end = Math.max(last.end, current.end). Otherwise push it as a new interval.",
        complexity: "Time: O(N log N) for sorting | Space: O(N) for output",
        hints: [
          "Always sort by start time first: intervals.sort((a, b) => a[0] - b[0]).",
          "Two intervals [a, b] and [c, d] (with a <= c) overlap if and only if c <= b.",
          "Handle empty input [] cleanly."
        ],
        fnName: "mergeIntervals",
        starterCode: `function mergeIntervals(intervals) {\n  // Return merged non-overlapping intervals\n  \n}`,
        solutionCode: `function mergeIntervals(intervals) {\n  if (!intervals || intervals.length <= 1) return intervals || [];\n  const sorted = intervals.map(x => [...x]).sort((a, b) => a[0] - b[0]);\n  const merged = [sorted[0]];\n  for (let i = 1; i < sorted.length; i++) {\n    const prev = merged[merged.length - 1];\n    const curr = sorted[i];\n    if (curr[0] <= prev[1]) {\n      prev[1] = Math.max(prev[1], curr[1]);\n    } else {\n      merged.push(curr);\n    }\n  }\n  return merged;\n}`,
        tests: [
          { input: [[[1,3],[2,6],[8,10],[15,18]]], expected: [[1,6],[8,10],[15,18]] },
          { input: [[[1,4],[4,5]]], expected: [[1,5]] },
          { input: [[[1,4],[0,4]]], expected: [[0,4]] },
          { input: [[[5,5]]], expected: [[5,5]] }
        ]
      },
      {
        id: "oa-lru-cache",
        title: "LRU Cache (O(1) Get & Put)",
        difficulty: "Medium",
        levels: ["3-6", "7-10", "11+"],
        pattern: "HashMap + Doubly Linked List",
        sourceName: "LeetCode #146 (Official)",
        sourceUrl: "https://leetcode.com/problems/lru-cache/",
        description: "Implement a Least Recently Used (LRU) cache supporting O(1) get(key) and put(key, value). For testing, implement runLRU(capacity, ops) where ops is an array like [['put',1,1],['get',1]]. Return an array of get() results (-1 if missing).",
        intuition: "In JavaScript, Map preserves insertion order in O(1). On get(key), delete and re-insert the key so it moves to the most-recently-used end. On put(key, val), if capacity is exceeded, evict map.keys().next().value (the oldest entry). In Java/C++, combine a HashMap with a Doubly Linked List.",
        complexity: "Time: O(1) per get/put | Space: O(capacity)",
        hints: [
          "JavaScript's built-in Map iterates keys in insertion order.",
          "Refreshing a key is simply: map.delete(k); map.set(k, v);",
          "When map.size > capacity, evict the first key from map.keys().next().value."
        ],
        fnName: "runLRU",
        starterCode: `function runLRU(capacity, ops) {\n  // ops: [['put', k, v] | ['get', k]]\n  // Return array of results from 'get' operations\n  \n}`,
        solutionCode: `function runLRU(capacity, ops) {\n  const cache = new Map();\n  const out = [];\n  for (const op of ops) {\n    if (op[0] === 'get') {\n      const k = op[1];\n      if (!cache.has(k)) {\n        out.push(-1);\n      } else {\n        const v = cache.get(k);\n        cache.delete(k);\n        cache.set(k, v);\n        out.push(v);\n      }\n    } else if (op[0] === 'put') {\n      const [, k, v] = op;\n      if (cache.has(k)) cache.delete(k);\n      cache.set(k, v);\n      if (cache.size > capacity) {\n        const oldestKey = cache.keys().next().value;\n        cache.delete(oldestKey);\n      }\n    }\n  }\n  return out;\n}`,
        tests: [
          {
            input: [2, [["put",1,1],["put",2,2],["get",1],["put",3,3],["get",2],["put",4,4],["get",1],["get",3],["get",4]]],
            expected: [1, -1, -1, 3, 4]
          },
          {
            input: [1, [["put",2,1],["get",2],["put",3,2],["get",2],["get",3]]],
            expected: [1, -1, 2]
          }
        ]
      },
      {
        id: "oa-sliding-window-max",
        title: "Sliding Window Maximum",
        difficulty: "Hard",
        levels: ["3-6", "7-10"],
        pattern: "Monotonic Deque",
        sourceName: "LeetCode #239 (Official)",
        sourceUrl: "https://leetcode.com/problems/sliding-window-maximum/",
        description: "Given an array nums and a sliding window of size k moving from left to right by 1 position, return the max value in each window in O(N) time.",
        intuition: "Maintain a deque of indices whose values are in strictly decreasing order. Before pushing i, pop smaller elements from the back (they can never be the max while nums[i] is in the window). Remove the front index if it falls outside [i - k + 1, i]. The front of the deque is always the window maximum.",
        complexity: "Time: O(N) amortized | Space: O(k)",
        hints: [
          "Store indices (not values) in the deque so you can detect when the front index expires.",
          "Index expires when deque[0] <= i - k.",
          "Start recording answers once i >= k - 1."
        ],
        fnName: "maxSlidingWindow",
        starterCode: `function maxSlidingWindow(nums, k) {\n  // Return array of max values for each window of size k\n  \n}`,
        solutionCode: `function maxSlidingWindow(nums, k) {\n  const dq = []; // stores indices\n  let head = 0;\n  const res = [];\n  for (let i = 0; i < nums.length; i++) {\n    if (head < dq.length && dq[head] <= i - k) head++;\n    while (head < dq.length && nums[dq[dq.length - 1]] <= nums[i]) {\n      dq.pop();\n    }\n    dq.push(i);\n    if (i >= k - 1) res.push(nums[dq[head]]);\n  }\n  return res;\n}`,
        tests: [
          { input: [[1,3,-1,-3,5,3,6,7], 3], expected: [3,3,5,5,6,7] },
          { input: [[1], 1], expected: [1] },
          { input: [[9,11], 2], expected: [11] }
        ]
      }
    ],
    mcqs: [
      {
        id: "mcq-1",
        levels: ["0-2", "3-6", "7-10", "11+"],
        question: "In a Monotonic Stack algorithm with a while-loop nested inside a for-loop over N elements, what is the worst-case time complexity?",
        options: ["O(N^2)", "O(N log N)", "O(N) amortized", "O(1)"],
        correctIndex: 2,
        explanation: "Each element is pushed onto the stack at most once and popped at most once. Total stack operations across the entire loop are at most 2N, making the overall time strictly O(N)."
      },
      {
        id: "mcq-2",
        levels: ["3-6", "7-10", "11+"],
        question: "In Apache Kafka, what is the maximum number of active consumers inside a single consumer group that can concurrently read from a topic with 6 partitions?",
        options: ["Unlimited", "6 (one per partition)", "12 (two per partition)", "1 (only the group leader)"],
        correctIndex: 1,
        explanation: "Per Apache Kafka official design, each partition is assigned to at most one consumer within a consumer group at a time. Extra consumers beyond the partition count remain idle as standbys.",
        sourceUrl: "https://kafka.apache.org/081/documentation.html"
      },
      {
        id: "mcq-3",
        levels: ["3-6", "7-10", "11+"],
        question: "Which Redis data structure provides O(log N) inserts and fast score-range queries (e.g., ZREVRANGE) ideal for ranking feeds or leaderboards?",
        options: ["Redis List", "Redis Set", "Redis Sorted Set (ZSET)", "Redis HyperLogLog"],
        correctIndex: 2,
        explanation: "Redis Sorted Sets combine a hash table and skip list, supporting O(log N) ZADD and fast range retrieval by score or rank.",
        sourceUrl: "https://redis.io/docs/latest/develop/data-types/sorted-sets/"
      },
      {
        id: "mcq-4",
        levels: ["7-10", "11+"],
        question: "According to the Google SRE Book on Managing Incidents, what is the FIRST priority during a live customer-facing P0 outage?",
        options: [
          "Identify the exact developer commit that caused the bug",
          "Stop the bleeding, restore service, and preserve evidence for root-causing",
          "Write a comprehensive postmortem before rolling back",
          "Scale up all database replicas regardless of symptoms"
        ],
        correctIndex: 1,
        explanation: "Google SRE best practices emphasize: Prioritize — stop the bleeding, restore service as quickly as possible (e.g., rollback/mitigate), and preserve logs/metrics for blameless root-cause analysis afterward.",
        sourceUrl: "https://sre.google/sre-book/managing-incidents/"
      }
    ]
  },

  round2DSA: [
    {
      id: "dsa-visible-people",
      title: "1944. Number of Visible People in a Queue",
      family: "Monotonic Stack",
      difficulty: "Hard",
      levels: ["3-6", "7-10", "11+"],
      hasVisualizer: "monotonic-stack",
      sourceName: "LeetCode #1944 (Official)",
      sourceUrl: "https://leetcode.com/problems/number-of-visible-people-in-a-queue/",
      description: "Given an array heights of distinct integers representing people standing left-to-right, return an array answer where answer[i] is the number of people person i can see to their right. Person i can see person j (i < j) if everyone strictly between them is shorter than both of them.",
      beginnerIntuition: "Walk from RIGHT to LEFT maintaining a decreasing stack of tall people. For person i: pop everyone on the stack shorter than heights[i]—person i can see each of them, and nobody to i's left will ever see them again (blocked by i!). If the stack is still non-empty after popping, person i can also see that first taller person (+1), who blocks anyone further right. Then push heights[i].",
      complexity: "Time: O(N) | Space: O(N)",
      fnName: "canSeePersonsCount",
      starterCode: `function canSeePersonsCount(heights) {\n  const n = heights.length;\n  const ans = new Array(n).fill(0);\n  const stack = [];\n  // Traverse from right to left\n  \n  return ans;\n}`,
      solutionCode: `function canSeePersonsCount(heights) {\n  const n = heights.length;\n  const ans = new Array(n).fill(0);\n  const stack = [];\n  for (let i = n - 1; i >= 0; i--) {\n    let visible = 0;\n    while (stack.length > 0 && stack[stack.length - 1] < heights[i]) {\n      stack.pop();\n      visible++;\n    }\n    if (stack.length > 0) visible++;\n    ans[i] = visible;\n    stack.push(heights[i]);\n  }\n  return ans;\n}`,
      tests: [
        { input: [[10,6,8,5,11,9]], expected: [3,1,2,1,1,0] },
        { input: [[5,1,2,3,10]], expected: [4,1,1,1,0] },
        { input: [[1,2,3,4]], expected: [1,1,1,0] },
        { input: [[10]], expected: [0] }
      ]
    },
    {
      id: "dsa-daily-temps",
      title: "739. Daily Temperatures",
      family: "Monotonic Stack",
      difficulty: "Medium",
      levels: ["0-2", "3-6"],
      hasVisualizer: null,
      sourceName: "LeetCode #739 (Official)",
      sourceUrl: "https://leetcode.com/problems/daily-temperatures/",
      description: "Given an array of daily temperatures, return an array answer such that answer[i] is the number of days you have to wait after the i-th day to get a warmer temperature. If there is no future day for which this is possible, keep answer[i] == 0.",
      beginnerIntuition: "Beginner warm-up to Monotonic Stack! Keep a stack of indices waiting for a warmer day. Whenever today's temperature is higher than temperatures[stack.top()], pop that earlier index prevIdx and record ans[prevIdx] = i - prevIdx. Push i onto the stack.",
      complexity: "Time: O(N) | Space: O(N)",
      fnName: "dailyTemperatures",
      starterCode: `function dailyTemperatures(temperatures) {\n  const ans = new Array(temperatures.length).fill(0);\n  // Use a monotonic decreasing stack of indices\n  \n  return ans;\n}`,
      solutionCode: `function dailyTemperatures(temperatures) {\n  const ans = new Array(temperatures.length).fill(0);\n  const stack = [];\n  for (let i = 0; i < temperatures.length; i++) {\n    while (stack.length > 0 && temperatures[i] > temperatures[stack[stack.length - 1]]) {\n      const prev = stack.pop();\n      ans[prev] = i - prev;\n    }\n    stack.push(i);\n  }\n  return ans;\n}`,
      tests: [
        { input: [[73,74,75,71,69,72,76,73]], expected: [1,1,4,2,1,1,0,0] },
        { input: [[30,40,50,60]], expected: [1,1,1,0] },
        { input: [[30,60,90]], expected: [1,1,0] },
        { input: [[90,80,70]], expected: [0,0,0] }
      ]
    },
    {
      id: "dsa-largest-rectangle",
      title: "84. Largest Rectangle in Histogram",
      family: "Monotonic Stack",
      difficulty: "Hard",
      levels: ["3-6", "7-10"],
      hasVisualizer: null,
      sourceName: "LeetCode #84 (Official)",
      sourceUrl: "https://leetcode.com/problems/largest-rectangle-in-histogram/",
      description: "Given an array of integers heights representing the histogram's bar height where the width of each bar is 1, return the area of the largest rectangle in the histogram.",
      beginnerIntuition: "Every maximal rectangle is limited by its shortest bar. Maintain a monotonically INCREASING stack of indices. When a shorter bar arrives at index i, pop taller bars: for each popped bar h, its right boundary is i and its left boundary is the new stack top (or -1). Width = i - leftBound - 1. Append a 0 sentinel at the end to flush remaining bars.",
      complexity: "Time: O(N) | Space: O(N)",
      fnName: "largestRectangleArea",
      starterCode: `function largestRectangleArea(heights) {\n  // Return max rectangle area in O(N)\n  \n}`,
      solutionCode: `function largestRectangleArea(heights) {\n  const stack = [];\n  let maxArea = 0;\n  const n = heights.length;\n  for (let i = 0; i <= n; i++) {\n    const curr = i === n ? 0 : heights[i];\n    while (stack.length > 0 && heights[stack[stack.length - 1]] > curr) {\n      const h = heights[stack.pop()];\n      const left = stack.length === 0 ? -1 : stack[stack.length - 1];\n      maxArea = Math.max(maxArea, h * (i - left - 1));\n    }\n    stack.push(i);\n  }\n  return maxArea;\n}`,
      tests: [
        { input: [[2,1,5,6,2,3]], expected: 10 },
        { input: [[2,4]], expected: 4 },
        { input: [[1,1,1,1]], expected: 4 },
        { input: [[0,9]], expected: 9 }
      ]
    },
    {
      id: "dsa-longest-equal-subarray",
      title: "2831. Find the Longest Equal Subarray",
      family: "Sliding Window",
      difficulty: "Medium",
      levels: ["0-2", "3-6", "7-10", "11+"],
      hasVisualizer: "sliding-window",
      sourceName: "LeetCode #2831 (Official)",
      sourceUrl: "https://leetcode.com/problems/find-the-longest-equal-subarray/",
      description: "Given an integer array nums and an integer k, return the length of the longest possible equal subarray (all elements identical) after deleting at most k elements from nums.",
      beginnerIntuition: "Maintain a sliding window [left..right] with a frequency map and maxFreq (highest frequency of any single number seen in the window). The number of elements we would need to DELETE inside the window is (windowLength - maxFreq). Whenever (right - left + 1) - maxFreq > k, shrink from left! Because we only care about growing maxFreq, we never even need to recompute maxFreq on shrink—the answer is simply maxFreq.",
      complexity: "Time: O(N) | Space: O(N)",
      fnName: "longestEqualSubarray",
      starterCode: `function longestEqualSubarray(nums, k) {\n  // Return max length of equal subarray after deleting <= k elements\n  \n}`,
      solutionCode: `function longestEqualSubarray(nums, k) {\n  const freq = new Map();\n  let left = 0;\n  let maxFreq = 0;\n  for (let right = 0; right < nums.length; right++) {\n    const count = (freq.get(nums[right]) || 0) + 1;\n    freq.set(nums[right], count);\n    if (count > maxFreq) maxFreq = count;\n    if (right - left + 1 - maxFreq > k) {\n      freq.set(nums[left], freq.get(nums[left]) - 1);\n      left++;\n    }\n  }\n  return maxFreq;\n}`,
      tests: [
        { input: [[1,3,2,3,1,3], 3], expected: 3 },
        { input: [[1,1,2,2,1,1], 2], expected: 4 },
        { input: [[1,2,3,4], 0], expected: 1 },
        { input: [[4,4,4,4], 1], expected: 4 }
      ]
    },
    {
      id: "dsa-char-replacement",
      title: "424. Longest Repeating Character Replacement",
      family: "Sliding Window",
      difficulty: "Medium",
      levels: ["0-2", "3-6", "7-10"],
      hasVisualizer: null,
      sourceName: "LeetCode #424 (Official)",
      sourceUrl: "https://leetcode.com/problems/longest-repeating-character-replacement/",
      description: "Given a string s of uppercase English letters and an integer k, you can replace any character up to k times. Return the length of the longest substring containing the same letter.",
      beginnerIntuition: "Exact twin of #2831! Here you REPLACE (instead of delete) up to k non-majority characters, so the answer is the valid window length (right - left + 1) rather than just maxFreq. Invariant: (windowLength - maxFreq) <= k.",
      complexity: "Time: O(N) | Space: O(26) = O(1)",
      fnName: "characterReplacement",
      starterCode: `function characterReplacement(s, k) {\n  // Return longest substring of same letter after <= k replacements\n  \n}`,
      solutionCode: `function characterReplacement(s, k) {\n  const count = new Map();\n  let left = 0, maxFreq = 0, best = 0;\n  for (let right = 0; right < s.length; right++) {\n    const ch = s[right];\n    const c = (count.get(ch) || 0) + 1;\n    count.set(ch, c);\n    if (c > maxFreq) maxFreq = c;\n    while (right - left + 1 - maxFreq > k) {\n      count.set(s[left], count.get(s[left]) - 1);\n      left++;\n    }\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}`,
      tests: [
        { input: ["ABAB", 2], expected: 4 },
        { input: ["AABABBA", 1], expected: 4 },
        { input: ["AAAA", 0], expected: 4 },
        { input: ["ABCDE", 1], expected: 2 }
      ]
    },
    {
      id: "dsa-trap-rain",
      title: "42. Trapping Rain Water",
      family: "Two Pointers / Stack",
      difficulty: "Hard",
      levels: ["3-6", "7-10", "11+"],
      hasVisualizer: null,
      sourceName: "LeetCode #42 (Official)",
      sourceUrl: "https://leetcode.com/problems/trapping-rain-water/",
      description: "Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.",
      beginnerIntuition: "Water above bar i equals min(maxLeft, maxRight) - height[i]. With two pointers (left=0, right=n-1), always advance the side with the smaller max wall because that side is guaranteed to be the bottleneck!",
      complexity: "Time: O(N) | Space: O(1)",
      fnName: "trap",
      starterCode: `function trap(height) {\n  // Return total units of trapped rain water\n  \n}`,
      solutionCode: `function trap(height) {\n  let l = 0, r = height.length - 1;\n  let leftMax = 0, rightMax = 0, water = 0;\n  while (l < r) {\n    if (height[l] < height[r]) {\n      leftMax = Math.max(leftMax, height[l]);\n      water += leftMax - height[l];\n      l++;\n    } else {\n      rightMax = Math.max(rightMax, height[r]);\n      water += rightMax - height[r];\n      r--;\n    }\n  }\n  return water;\n}`,
      tests: [
        { input: [[0,1,0,2,1,0,1,3,2,1,2,1]], expected: 6 },
        { input: [[4,2,0,3,2,5]], expected: 9 },
        { input: [[1,2,3]], expected: 0 },
        { input: [[]], expected: 0 }
      ]
    }
  ],

  round3LLD: [
    {
      id: "lld-blinkit",
      title: "Design Blinkit (10-Minute Quick-Commerce)",
      levels: ["0-2", "3-6", "7-10", "11+"],
      simulatorType: "blinkit",
      sourceName: "Refactoring.Guru Design Patterns (Official)",
      sourceUrl: "https://refactoring.guru/",
      requirements: [
        "Customers see only SKUs available in their nearest hyperlocal Dark Store (geo-radius).",
        "Prevent overselling when 2 users buy the last unit concurrently (Inventory Reservation / Lock).",
        "Auto-assign the nearest AVAILABLE delivery partner using a pluggable strategy.",
        "Track strict Order lifecycle: CREATED -> PACKING -> OUT_FOR_DELIVERY -> DELIVERED."
      ],
      patterns: [
        { name: "Strategy Pattern", usage: "Swap RiderAssignmentStrategy (NearestRider vs BatchOrderRider) or PricingStrategy without touching OrderService." },
        { name: "State Pattern", usage: "Enforce valid OrderStatus transitions so a CANCELLED order cannot jump to DELIVERED." },
        { name: "Optimistic / Pessimistic Locking", usage: "Atomic stock reservation per (darkStoreId, skuId) with TTL auto-release on payment timeout." },
        { name: "Single Responsibility (SOLID)", usage: "Separate InventoryService, OrderService, RiderMatchingService, and NotificationObserver." }
      ],
      classDiagram: `┌────────────────────┐      ┌──────────────────────┐
│    DarkStore       │1    *│    InventoryItem     │
├────────────────────┤──────┤──────────────────────┤
│ - id, lat, lng     │      │ - skuId, price       │
│ - inventory: Map   │      │ - qty, version       │
├────────────────────┤      ├──────────────────────┤
│ + reserveStock()   │      │ + atomicDecrement()  │
└────────────────────┘      └──────────────────────┘
           ▲
           │ uses
┌──────────┴─────────┐      ┌──────────────────────┐
│   OrderService     │─────▶│ «interface»          │
├────────────────────┤      │ RiderMatchStrategy   │
│ + placeOrder()     │      ├──────────────────────┤
│ + advanceStatus()  │      │ + assignRider(store) │
└────────────────────┘      └──────────▲───────────┘
                                       │
                            ┌──────────┴───────────┐
                            │ NearestRiderStrategy │
                            └──────────────────────┘`,
      codeSample: `// Clean SOLID TypeScript / Java-style Machine Coding Skeleton
interface RiderMatchStrategy {
  assignRider(store: DarkStore, riders: DeliveryPartner[]): DeliveryPartner | null;
}

class NearestRiderStrategy implements RiderMatchStrategy {
  assignRider(store: DarkStore, riders: DeliveryPartner[]): DeliveryPartner | null {
    return riders
      .filter(r => r.status === 'AVAILABLE')
      .sort((a, b) => a.distanceTo(store) - b.distanceTo(store))[0] || null;
  }
}

class OrderService {
  constructor(
    private inventory: InventoryService,
    private matcher: RiderMatchStrategy
  ) {}

  placeOrder(userId: string, storeId: string, items: CartItem[]) {
    // 1. Atomically reserve inventory (prevents race-condition overselling)
    this.inventory.reserveAllOrRollback(storeId, items);
    // 2. Match nearest rider via injected Strategy
    const rider = this.matcher.assignRider(store, activeRiders);
    // 3. Create immutable Order with State Machine
    return new Order(userId, storeId, items, rider, 'CREATED');
  }
}`
    },
    {
      id: "lld-splitwise",
      title: "Design Splitwise (Expense Sharing Engine)",
      levels: ["0-2", "3-6", "7-10"],
      simulatorType: "splitwise",
      sourceName: "Refactoring.Guru Strategy Pattern (Official)",
      sourceUrl: "https://refactoring.guru/",
      requirements: [
        "Support groups and 1-on-1 expenses with multiple split modes: EQUAL, EXACT, PERCENTAGE.",
        "Validate invariants before persisting (e.g., percentages must sum to 100%, exact splits sum to total).",
        "Compute net balances per user and simplify debts to minimize total transactions."
      ],
      patterns: [
        { name: "Strategy Pattern", usage: "SplitStrategy interface with EqualSplit, ExactSplit, and PercentSplit implementations." },
        { name: "Factory Pattern", usage: "SplitStrategyFactory returns the right validator & calculator based on SplitType enum." },
        { name: "Open/Closed Principle (SOLID)", usage: "Adding SHARES split later requires adding 1 new class—zero edits to ExpenseService." }
      ],
      classDiagram: `┌──────────────────────┐      ┌──────────────────────┐
│   ExpenseService     │─────▶│ «interface»          │
├──────────────────────┤      │ SplitStrategy        │
│ - balanceSheet: Map  │      ├──────────────────────┤
│ + addExpense()       │      │ + validate(total)    │
│ + simplifyDebts()    │      │ + computeSplits()    │
└──────────────────────┘      └──────────▲───────────┘
                                         │
                 ┌───────────────────────┼───────────────────────┐
       ┌─────────┴─────────┐   ┌─────────┴─────────┐   ┌─────────┴─────────┐
       │   EqualSplit      │   │    ExactSplit     │   │   PercentSplit    │
       └───────────────────┘   └───────────────────┘   └───────────────────┘`,
      codeSample: `interface SplitStrategy {
  validate(total: number, inputs: SplitInput[]): void;
  calculate(total: number, inputs: SplitInput[]): Map<string, number>;
}

class EqualSplitStrategy implements SplitStrategy {
  validate(total: number, inputs: SplitInput[]) {
    if (inputs.length === 0 || total <= 0) throw new Error('Invalid equal split');
  }
  calculate(total: number, inputs: SplitInput[]) {
    const share = Math.round((total / inputs.length) * 100) / 100;
    const result = new Map<string, number>();
    inputs.forEach(i => result.set(i.userId, share));
    return result;
  }
}`
    },
    {
      id: "lld-ratelimiter",
      title: "Design Pluggable Rate Limiter Library",
      levels: ["3-6", "7-10", "11+"],
      simulatorType: "ratelimiter",
      sourceName: "Refactoring.Guru & AWS Architecture (Official)",
      sourceUrl: "https://docs.aws.amazon.com/whitepapers/latest/microservices-on-aws/distributed-systems-components.html",
      requirements: [
        "Limit API requests per user/API-key (e.g., 5 requests per 10 seconds).",
        "Support multiple algorithms interchangeably: Token Bucket, Sliding Window Log.",
        "Thread-safe per key with O(1) fast path and low memory overhead."
      ],
      patterns: [
        { name: "Strategy Pattern", usage: "RateLimiter interface implemented by TokenBucketLimiter and SlidingWindowLimiter." },
        { name: "Factory + Registry", usage: "Configure per-endpoint rules (e.g., /login strict, /search relaxed) dynamically." },
        { name: "Dependency Inversion (SOLID)", usage: "Inject TimeProvider / Clock interface so unit tests run deterministically without sleep()." }
      ],
      classDiagram: `┌────────────────────────┐      ┌──────────────────────────┐
│  RateLimiterMiddleware │─────▶│ «interface»              │
├────────────────────────┤      │ RateLimiter              │
│ - rules: Map<Route,RL> │      ├──────────────────────────┤
│ + allowRequest(key)    │      │ + tryAcquire(key): bool  │
└────────────────────────┘      └────────────▲─────────────┘
                                             │
                          ┌──────────────────┴──────────────────┐
                ┌─────────┴──────────┐               ┌──────────┴──────────┐
                │ TokenBucketLimiter │               │ SlidingWindowLimiter│
                └────────────────────┘               └─────────────────────┘`,
      codeSample: `class TokenBucketLimiter {
  constructor(capacity, refillRatePerSec) {
    this.capacity = capacity;
    this.refillRate = refillRatePerSec;
    this.buckets = new Map();
  }
  tryAcquire(clientId, nowMs = Date.now()) {
    const b = this.buckets.get(clientId) || { tokens: this.capacity, lastMs: nowMs };
    const elapsedSec = (nowMs - b.lastMs) / 1000;
    b.tokens = Math.min(this.capacity, b.tokens + elapsedSec * this.refillRate);
    b.lastMs = nowMs;
    if (b.tokens >= 1) {
      b.tokens -= 1;
      this.buckets.set(clientId, b);
      return true;
    }
    this.buckets.set(clientId, b);
    return false;
  }
}`
    }
  ],

  round4HLD: [
    {
      id: "hld-twitter",
      title: "Design a Twitter-like News Feed",
      levels: ["0-2", "3-6", "7-10", "11+"],
      simulatorType: "fanout",
      apis: [
        "POST /v1/tweets — { userId, content, mediaIds[] } -> 201 Created { tweetId, createdAt }",
        "GET /v1/feed?cursor=<tweetId>&limit=20 — Cursor-paginated home timeline (no OFFSET!)",
        "POST /v1/users/{id}/follow — Updates social graph & invalidates/warms timeline cache"
      ],
      schema: [
        "Tweets Table (Sharded by tweet_id / Snowflake ID): tweet_id (PK), author_id, body, created_at",
        "Follows Table (Sharded by follower_id / Graph DB): follower_id, followee_id, created_at",
        "Home Timeline Cache (Redis ZSET): key = feed:{user_id}, score = timestamp, member = tweet_id (capped to top 800)"
      ],
      deepDive: [
        { title: "Push (Fan-out on Write)", detail: "When a normal user (<10k followers) tweets, a Kafka worker pushes tweet_id into every active follower's Redis ZSET. Reads are O(1) (<10ms)." },
        { title: "Pull (Fan-out on Read)", detail: "For celebrities (50M followers), fan-out on write causes massive write amplification and lag. Instead, merge celebrity tweets at read time." },
        { title: "Hybrid Approach (Industry Standard)", detail: "Fan-out on write for regular users + pull-and-merge at read time for celebrities. Skip inactive users (>30 days) to save Redis RAM." },
        { title: "Sharding & Fault Tolerance", detail: "Use time-sortable Snowflake IDs for range-friendly pagination. Decouple ingestion with Apache Kafka so feed workers absorb traffic spikes with backpressure." }
      ],
      sources: [
        { name: "Redis Sorted Sets Docs", url: "https://redis.io/docs/latest/develop/data-types/sorted-sets/" },
        { name: "Apache Kafka Partitioning & Design", url: "https://kafka.apache.org/081/documentation.html" },
        { name: "AWS Microservices Distributed Components", url: "https://docs.aws.amazon.com/whitepapers/latest/microservices-on-aws/distributed-systems-components.html" }
      ]
    },
    {
      id: "hld-ratelimiter",
      title: "Design a Distributed API Rate Limiter",
      levels: ["3-6", "7-10", "11+"],
      simulatorType: "hld-ratelimit",
      apis: [
        "Edge Gateway Middleware intercepts all incoming API requests before upstream microservices.",
        "Response Headers: X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Retry-After.",
        "HTTP 429 Too Many Requests returned when quota is exceeded."
      ],
      schema: [
        "Redis Key: rl:{route}:{user_id} -> Hash { tokens, last_refill_ts } or Sorted Set of request timestamps.",
        "Rule Config Store (DB + local in-memory cache synced via pub/sub): route, limit, window_sec, burst."
      ],
      deepDive: [
        { title: "Atomicity via Redis Lua Scripts", detail: "Read-modify-write across distributed gateways creates race conditions. Execute token check + decrement in a single atomic Redis Lua script." },
        { title: "Fail-Open vs Fail-Closed", detail: "If Redis is unreachable, payment/auth endpoints may fail-closed (reject) while read-only browsing fails-open (allow) to protect revenue." },
        { title: "Multi-Region Sync Trade-off", detail: "Sticky routing keeps a user on one region's Redis; global hard limits use eventual sync with slight burst tolerance to avoid cross-region RTT latency." }
      ],
      sources: [
        { name: "AWS Distributed Systems & API Gateway", url: "https://docs.aws.amazon.com/whitepapers/latest/microservices-on-aws/distributed-systems-components.html" },
        { name: "Redis Official Documentation", url: "https://redis.io/docs/latest/develop/data-types/sorted-sets/" },
        { name: "Martin Fowler Architecture Guide", url: "https://martinfowler.com/architecture/" }
      ]
    },
    {
      id: "hld-url-shortener",
      title: "Design a Scalable URL Shortener (TinyURL)",
      levels: ["0-2", "3-6", "7-10"],
      simulatorType: "url-estimator",
      apis: [
        "POST /v1/urls — { longUrl, customAlias?, expiresAt? } -> 201 { shortUrl }",
        "GET /{shortCode} -> HTTP 301 (Permanent, browser-cached) or HTTP 302 (Temporary, enables analytics)"
      ],
      schema: [
        "URLs Table (NoSQL / Sharded SQL): short_code (PK, 7-char Base62), long_url, user_id, created_at, expires_at.",
        "62^7 = 3.52 trillion unique codes — enough for 100M URLs/day for ~96 years."
      ],
      deepDive: [
        { title: "Key Generation Service (KGS) / Snowflake", detail: "Avoid MD5 hash collisions by pre-generating unique 64-bit IDs (or counter ranges per app server) and encoding them in Base62 [a-zA-Z0-9]." },
        { title: "301 vs 302 Redirect Trade-off", detail: "301 reduces server load because browsers cache the redirect; 302 hits your server every time so you can track click analytics reliably." },
        { title: "Read-Heavy Caching (100:1 Read:Write)", detail: "Serve hot redirects from CDN Edge + Redis LRU cache, offloading 80%+ of traffic from the primary database." }
      ],
      sources: [
        { name: "Martin Fowler Software Architecture", url: "https://martinfowler.com/architecture/" },
        { name: "AWS Implementing Microservices", url: "https://docs.aws.amazon.com/whitepapers/latest/microservices-on-aws/distributed-systems-components.html" }
      ]
    }
  ],

  hldFlashcards: [
    { q: "Why prefer Cursor Pagination over OFFSET pagination on high-traffic feeds?", a: "OFFSET forces the DB to scan and discard all prior rows (O(N)) and causes duplicate/skipped items when new posts arrive. Cursor pagination (WHERE id < last_id LIMIT 20) uses the B-Tree index in O(log N) and stays consistent." },
    { q: "How do you prevent Cache Stampede (Thundering Herd) when a hot key expires?", a: "Use request coalescing (singleflight mutex per key), probabilistic early expiration, or background cache refresh before TTL expires." },
    { q: "When should you choose Apache Kafka over a synchronous REST call?", a: "Use Kafka when services can be decoupled in time (e.g., feed fan-out, audit logging, notifications, analytics) to absorb traffic spikes, retry failed consumers, and replay events." },
    { q: "What is the Strangler Fig pattern for legacy modernization?", a: "Incrementally route specific endpoints or traffic slices from a legacy monolith to new cloud microservices behind an API Gateway/proxy until the legacy system can be safely retired—minimizing big-bang outage risk." }
  ],

  round5BarRaiser: [
    {
      id: "bar-arch",
      title: "End-to-End Architecture of Your Flagship System",
      levels: ["0-2", "3-6", "7-10", "11+"],
      prompt: "Walk me through the most complex system you have built or modernized. Draw the data flow, explain 2 major trade-offs you made, and share what you would redesign today.",
      levelGuidance: {
        "0-2": "Focus on your component's API contract, DB tables, how you tested it, and one bottleneck you fixed.",
        "3-6": "Explain service boundaries, caching/queue choices, failure modes, and concrete latency/throughput metrics.",
        "7-10": "Highlight cross-team contracts, scaling limits, cost vs reliability trade-offs, and observability.",
        "11+": "Connect architecture to business ROI, migration strategy (zero-downtime cutover), governance, and team enablement."
      },
      signals: [
        "Clear separation of business requirement vs technical architecture",
        "Honest articulation of trade-offs (what you gave up to get latency/consistency)",
        "Quantified before-and-after metrics (p99 latency, uptime, cost saved)"
      ],
      modelAnswer: "Situation: Legacy middleware caused peak-hour latency spikes and fragile deployments. Task: Modernize 15+ routing services to cloud-native microservices with zero downtime. Action: Applied the Strangler Fig pattern behind an API Gateway, introduced idempotent Kafka consumers with DLQs, and built unified tracing/SLOs before cutover. Result: Cut latency by 30%, achieved 99.9%+ availability, and reduced incident MTTR.",
      sourceName: "Martin Fowler — Patterns of Legacy Displacement",
      sourceUrl: "https://martinfowler.com/architecture/"
    },
    {
      id: "bar-incident",
      title: "Handling a Live P0 Production Incident",
      levels: ["0-2", "3-6", "7-10", "11+"],
      prompt: "Tell me about a high-severity production outage you handled. How did you triage under pressure, communicate with stakeholders, and prevent recurrence?",
      levelGuidance: {
        "0-2": "Show calm debugging: checking logs/metrics, escalating early, and adding a regression test.",
        "3-6": "Show fast mitigation (rollback/feature flag), root-cause isolation, and automated alerting fixes.",
        "7-10": "Show structured Incident Command roles (IC, Ops, Comms), blast-radius containment, and systemic fixes.",
        "11+": "Show executive stakeholder updates, blameless postmortem culture, error budgets, and org-wide guardrails."
      },
      signals: [
        "Mitigate first, root-cause second (stop customer impact immediately)",
        "Clear role delegation (Incident Commander, Ops Lead, Comms Lead)",
        "Blameless postmortem with concrete, tracked action items"
      ],
      modelAnswer: "Following Google SRE Incident Command principles: I first declared the incident and separated roles (Ops Lead executing mitigation, Comms Lead updating leadership every 15 mins). We halted the bad rollout and rolled back within 12 minutes to stop customer impact, preserved heap dumps/traces, then ran a blameless postmortem that added canary health gates and automated rollback triggers.",
      sourceName: "Google SRE Book — Managing Incidents (Official)",
      sourceUrl: "https://sre.google/sre-book/managing-incidents/"
    },
    {
      id: "bar-disagreement",
      title: "Resolving a High-Stakes Technical Disagreement",
      levels: ["3-6", "7-10", "11+"],
      prompt: "Describe a time you strongly disagreed with a peer, architect, or stakeholder on a technical direction. How did you handle it, and what happened?",
      levelGuidance: {
        "0-2": "Focus on listening first, backing your view with a small benchmark/data, and staying collaborative.",
        "3-6": "Show RFC/ADR writing, objective pros/cons matrix, and prototyping to settle debates with evidence.",
        "7-10": "Show aligning competing team incentives, disagree-and-commit when appropriate, and preserving trust.",
        "11+": "Show balancing short-term product deadlines with long-term platform health, and building durable decision frameworks."
      },
      signals: [
        "No ego or blaming; anchored in customer impact and objective data",
        "Wrote a lightweight RFC/POC to test assumptions instead of arguing opinions",
        "Demonstrates 'Have Backbone; Disagree and Commit' once decided"
      ],
      modelAnswer: "A partner team pushed for synchronous REST calls across 4 services to hit a launch date, while I saw cascading timeout risk. Instead of debating abstractly, I ran a 2-hour load test showing p99 tail latency tripling under partial failure, and proposed a minimal async queue + idempotency key design that added only 2 days. Both teams aligned on the data, shipped on time, and avoided peak-load outages.",
      sourceName: "Amazon Leadership Principles (Official)",
      sourceUrl: "https://www.aboutamazon.in/about-us/leadership-principles"
    },
    {
      id: "bar-challenge",
      title: "Hardest Technical Challenge & Ambiguity",
      levels: ["0-2", "3-6", "7-10", "11+"],
      prompt: "What is the hardest technical problem you solved where the root cause or requirements were initially unclear?",
      levelGuidance: {
        "0-2": "Show structured hypothesis-driven debugging instead of trial-and-error.",
        "3-6": "Show profiling, isolating distributed race conditions or memory/DB bottlenecks, and measurable impact.",
        "7-10": "Show breaking down ambiguous multi-service constraints into phased milestones with clear exit criteria.",
        "11+": "Show turning an ambiguous executive goal (e.g., enterprise AI adoption or platform scaling) into a repeatable program."
      },
      signals: [
        "Hypothesis-driven investigation using real telemetry/metrics",
        "Clear decomposition of an ambiguous problem into verifiable steps",
        "Long-term preventive mechanism left behind for the team"
      ],
      modelAnswer: "We faced intermittent data inconsistency under peak load with no obvious exceptions in logs. I correlated distributed traces with DB lock metrics, isolated a non-atomic read-then-write race condition across parallel workers, introduced optimistic locking + idempotent retries, and validated the fix under 3x synthetic load—eliminating the defect completely.",
      sourceName: "Google SRE — Incident Management Guide (Official)",
      sourceUrl: "https://sre.google/resources/practices-and-processes/incident-management-guide/"
    }
  ]
};
