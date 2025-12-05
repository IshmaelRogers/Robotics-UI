/*!
 * Robotics Dashboard - Task Store
 * Zustand-based state management for task queue and agent status
 */

import { create } from "zustand";

// Agent configuration with colors matching the requirements
export const AGENTS = {
  ros2_control: { name: "ros2_control", color: "#3B82F6", icon: "blue" },
  behavior_tree: { name: "Behavior Tree", color: "#8B5CF6", icon: "purple" },
  nav2: { name: "Nav2", color: "#78716C", icon: "brown" },
  moveit2: { name: "MoveIt2", color: "#F97316", icon: "orange" },
  cv: { name: "CV", color: "#22C55E", icon: "green" },
  integration: { name: "Integration", color: "#EAB308", icon: "yellow" },
  validation: { name: "Validation", color: "#EF4444", icon: "red" },
};

// Task status types
export const TASK_STATUS = {
  PENDING: "pending",
  ASSIGNED: "assigned",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  FAILED: "failed",
};

// Agent status types
export const AGENT_STATUS = {
  IDLE: "idle",
  WORKING: "working",
  ERROR: "error",
};

// Status colors for UI
export const STATUS_COLORS = {
  [TASK_STATUS.PENDING]: "#6B7280",
  [TASK_STATUS.ASSIGNED]: "#3B82F6",
  [TASK_STATUS.IN_PROGRESS]: "#EAB308",
  [TASK_STATUS.COMPLETED]: "#22C55E",
  [TASK_STATUS.FAILED]: "#EF4444",
};

// Mock data for development/fallback
const generateMockTasks = () => [
  {
    id: 1,
    description: "Initialize ROS 2 control nodes",
    status: TASK_STATUS.COMPLETED,
    agent: "ros2_control",
    milestone: "Setup",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
    dependencies: [],
    retryCount: 0,
  },
  {
    id: 2,
    description: "Configure behavior tree for navigation",
    status: TASK_STATUS.IN_PROGRESS,
    agent: "behavior_tree",
    milestone: "Navigation",
    createdAt: new Date(Date.now() - 2400000).toISOString(),
    updatedAt: new Date(Date.now() - 300000).toISOString(),
    dependencies: [1],
    retryCount: 0,
  },
  {
    id: 3,
    description: "Setup Nav2 path planner",
    status: TASK_STATUS.ASSIGNED,
    agent: "nav2",
    milestone: "Navigation",
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    updatedAt: new Date(Date.now() - 600000).toISOString(),
    dependencies: [1],
    retryCount: 0,
  },
  {
    id: 4,
    description: "Configure MoveIt2 motion planning",
    status: TASK_STATUS.PENDING,
    agent: "moveit2",
    milestone: "Motion",
    createdAt: new Date(Date.now() - 1200000).toISOString(),
    updatedAt: new Date(Date.now() - 1200000).toISOString(),
    dependencies: [2, 3],
    retryCount: 0,
  },
  {
    id: 5,
    description: "Initialize computer vision pipeline",
    status: TASK_STATUS.PENDING,
    agent: "cv",
    milestone: "Perception",
    createdAt: new Date(Date.now() - 900000).toISOString(),
    updatedAt: new Date(Date.now() - 900000).toISOString(),
    dependencies: [],
    retryCount: 0,
  },
  {
    id: 6,
    description: "Integrate sensor fusion module",
    status: TASK_STATUS.FAILED,
    agent: "integration",
    milestone: "Integration",
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    dependencies: [1, 5],
    retryCount: 2,
    error: "Timeout waiting for sensor data",
  },
  {
    id: 7,
    description: "Run system validation tests",
    status: TASK_STATUS.PENDING,
    agent: "validation",
    milestone: "Validation",
    createdAt: new Date(Date.now() - 600000).toISOString(),
    updatedAt: new Date(Date.now() - 600000).toISOString(),
    dependencies: [2, 3, 4, 5, 6],
    retryCount: 0,
  },
];

const generateMockLogs = (taskId) => [
  {
    id: 1,
    taskId,
    timestamp: new Date(Date.now() - 300000).toISOString(),
    level: "INFO",
    message: `Task ${taskId} initialized`,
  },
  {
    id: 2,
    taskId,
    timestamp: new Date(Date.now() - 240000).toISOString(),
    level: "INFO",
    message: "Connecting to ROS 2 network...",
  },
  {
    id: 3,
    taskId,
    timestamp: new Date(Date.now() - 180000).toISOString(),
    level: "DEBUG",
    message: "Node discovery complete. Found 12 nodes.",
  },
  {
    id: 4,
    taskId,
    timestamp: new Date(Date.now() - 120000).toISOString(),
    level: "INFO",
    message: "Processing task requirements...",
  },
  {
    id: 5,
    taskId,
    timestamp: new Date(Date.now() - 60000).toISOString(),
    level: "WARN",
    message: "High latency detected on /sensor_data topic",
  },
  {
    id: 6,
    taskId,
    timestamp: new Date().toISOString(),
    level: "INFO",
    message: "Task execution in progress...",
  },
];

const generateMockAgentStatus = () => ({
  ros2_control: { status: AGENT_STATUS.IDLE, lastUpdate: new Date().toISOString() },
  behavior_tree: { status: AGENT_STATUS.WORKING, lastUpdate: new Date().toISOString() },
  nav2: { status: AGENT_STATUS.WORKING, lastUpdate: new Date().toISOString() },
  moveit2: { status: AGENT_STATUS.IDLE, lastUpdate: new Date().toISOString() },
  cv: { status: AGENT_STATUS.IDLE, lastUpdate: new Date().toISOString() },
  integration: { status: AGENT_STATUS.ERROR, lastUpdate: new Date().toISOString() },
  validation: { status: AGENT_STATUS.IDLE, lastUpdate: new Date().toISOString() },
});

// API base URL - configurable
const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

// Main Zustand store
const useTaskStore = create((set, get) => ({
  // State
  tasks: [],
  selectedTaskId: null,
  selectedTaskLogs: [],
  agentStatus: {},
  filter: "all",
  agentFilter: null,
  milestoneFilter: null,
  isLoading: false,
  error: null,
  isConnected: false,
  useMockData: true,

  // Actions
  setTasks: (tasks) => set({ tasks }),

  setSelectedTask: (taskId) => {
    set({ selectedTaskId: taskId });
    if (taskId) {
      get().fetchTaskLogs(taskId);
    }
  },

  setFilter: (filter) => set({ filter }),

  setAgentFilter: (agent) => set({ agentFilter: agent }),

  setMilestoneFilter: (milestone) => set({ milestoneFilter: milestone }),

  setAgentStatus: (status) => set({ agentStatus: status }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  setConnected: (isConnected) => set({ isConnected }),

  // Computed: Get filtered tasks
  getFilteredTasks: () => {
    const { tasks, filter, agentFilter, milestoneFilter } = get();

    return tasks.filter((task) => {
      // Status filter
      if (filter !== "all" && task.status !== filter) {
        return false;
      }

      // Agent filter
      if (agentFilter && task.agent !== agentFilter) {
        return false;
      }

      // Milestone filter
      if (milestoneFilter && task.milestone !== milestoneFilter) {
        return false;
      }

      return true;
    });
  },

  // Get selected task
  getSelectedTask: () => {
    const { tasks, selectedTaskId } = get();
    return tasks.find((t) => t.id === selectedTaskId) || null;
  },

  // API Actions
  fetchTasks: async () => {
    const { useMockData } = get();
    set({ isLoading: true, error: null });

    try {
      if (useMockData) {
        // Use mock data
        await new Promise((resolve) => setTimeout(resolve, 500));
        set({ tasks: generateMockTasks(), isLoading: false, isConnected: true });
        return;
      }

      const response = await fetch(`${API_BASE_URL}/task/list`);
      if (!response.ok) throw new Error("Failed to fetch tasks");

      const data = await response.json();
      set({ tasks: data, isLoading: false, isConnected: true });
    } catch (error) {
      console.warn("API unavailable, using mock data:", error.message);
      set({
        tasks: generateMockTasks(),
        isLoading: false,
        useMockData: true,
        isConnected: false,
      });
    }
  },

  fetchTaskLogs: async (taskId) => {
    const { useMockData } = get();

    try {
      if (useMockData) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        set({ selectedTaskLogs: generateMockLogs(taskId) });
        return;
      }

      const response = await fetch(`${API_BASE_URL}/task/log?id=${taskId}`);
      if (!response.ok) throw new Error("Failed to fetch logs");

      const data = await response.json();
      set({ selectedTaskLogs: data });
    } catch (error) {
      console.warn("Failed to fetch logs, using mock data:", error.message);
      set({ selectedTaskLogs: generateMockLogs(taskId) });
    }
  },

  fetchAgentStatus: async () => {
    const { useMockData } = get();

    try {
      if (useMockData) {
        set({ agentStatus: generateMockAgentStatus() });
        return;
      }

      const response = await fetch(`${API_BASE_URL}/agents/status`);
      if (!response.ok) throw new Error("Failed to fetch agent status");

      const data = await response.json();
      set({ agentStatus: data });
    } catch (error) {
      console.warn("Failed to fetch agent status, using mock data:", error.message);
      set({ agentStatus: generateMockAgentStatus() });
    }
  },

  createTask: async (description) => {
    const { useMockData, tasks } = get();
    set({ isLoading: true, error: null });

    try {
      if (useMockData) {
        const newTask = {
          id: Math.max(...tasks.map((t) => t.id), 0) + 1,
          description,
          status: TASK_STATUS.PENDING,
          agent: null,
          milestone: "Custom",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          dependencies: [],
          retryCount: 0,
        };
        set({ tasks: [...tasks, newTask], isLoading: false });
        return newTask;
      }

      const response = await fetch(`${API_BASE_URL}/task`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });

      if (!response.ok) throw new Error("Failed to create task");

      const data = await response.json();
      set({ tasks: [...tasks, data], isLoading: false });
      return data;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  retryTask: async (taskId) => {
    const { useMockData, tasks } = get();

    try {
      if (useMockData) {
        const updatedTasks = tasks.map((t) =>
          t.id === taskId
            ? { ...t, status: TASK_STATUS.PENDING, retryCount: t.retryCount + 1, error: null }
            : t
        );
        set({ tasks: updatedTasks });
        return;
      }

      const response = await fetch(`${API_BASE_URL}/task/${taskId}/retry`, {
        method: "POST",
      });

      if (!response.ok) throw new Error("Failed to retry task");

      await get().fetchTasks();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  reassignTask: async (taskId, newAgent) => {
    const { useMockData, tasks } = get();

    try {
      if (useMockData) {
        const updatedTasks = tasks.map((t) =>
          t.id === taskId ? { ...t, agent: newAgent, status: TASK_STATUS.ASSIGNED } : t
        );
        set({ tasks: updatedTasks });
        return;
      }

      const response = await fetch(`${API_BASE_URL}/task/${taskId}/reassign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agent: newAgent }),
      });

      if (!response.ok) throw new Error("Failed to reassign task");

      await get().fetchTasks();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  loadProject: async (path) => {
    const { useMockData } = get();
    set({ isLoading: true, error: null });

    try {
      if (useMockData) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        set({ isLoading: false });
        return { success: true, message: "Project loaded (mock)" };
      }

      const response = await fetch(`${API_BASE_URL}/project/load`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path }),
      });

      if (!response.ok) throw new Error("Failed to load project");

      const data = await response.json();
      set({ isLoading: false });
      await get().fetchTasks();
      return data;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  generateTasks: async () => {
    const { useMockData, tasks } = get();
    set({ isLoading: true, error: null });

    try {
      if (useMockData) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        const newTasks = [
          ...tasks,
          {
            id: Math.max(...tasks.map((t) => t.id), 0) + 1,
            description: "Auto-generated: Configure URDF model",
            status: TASK_STATUS.PENDING,
            agent: "ros2_control",
            milestone: "Setup",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            dependencies: [],
            retryCount: 0,
          },
          {
            id: Math.max(...tasks.map((t) => t.id), 0) + 2,
            description: "Auto-generated: Setup TF2 tree",
            status: TASK_STATUS.PENDING,
            agent: "integration",
            milestone: "Integration",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            dependencies: [],
            retryCount: 0,
          },
        ];
        set({ tasks: newTasks, isLoading: false });
        return;
      }

      const response = await fetch(`${API_BASE_URL}/tasks/generate`, {
        method: "POST",
      });

      if (!response.ok) throw new Error("Failed to generate tasks");

      await get().fetchTasks();
      set({ isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  validateSystem: async () => {
    const { useMockData, tasks } = get();
    set({ isLoading: true, error: null });

    try {
      if (useMockData) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        const validationTask = {
          id: Math.max(...tasks.map((t) => t.id), 0) + 1,
          description: "System validation sweep",
          status: TASK_STATUS.IN_PROGRESS,
          agent: "validation",
          milestone: "Validation",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          dependencies: [],
          retryCount: 0,
        };
        set({ tasks: [...tasks, validationTask], isLoading: false });
        return;
      }

      const response = await fetch(`${API_BASE_URL}/system/validate`, {
        method: "POST",
      });

      if (!response.ok) throw new Error("Failed to start validation");

      await get().fetchTasks();
      set({ isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  resetWorkspace: async () => {
    const { useMockData } = get();
    set({ isLoading: true, error: null });

    try {
      if (useMockData) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        set({
          tasks: [],
          selectedTaskId: null,
          selectedTaskLogs: [],
          filter: "all",
          agentFilter: null,
          milestoneFilter: null,
          isLoading: false,
        });
        return;
      }

      const response = await fetch(`${API_BASE_URL}/workspace/reset`, {
        method: "POST",
      });

      if (!response.ok) throw new Error("Failed to reset workspace");

      set({
        tasks: [],
        selectedTaskId: null,
        selectedTaskLogs: [],
        filter: "all",
        agentFilter: null,
        milestoneFilter: null,
        isLoading: false,
      });
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  // Update single task (from SSE/WebSocket)
  updateTask: (updatedTask) => {
    const { tasks } = get();
    const index = tasks.findIndex((t) => t.id === updatedTask.id);

    if (index >= 0) {
      const newTasks = [...tasks];
      newTasks[index] = { ...newTasks[index], ...updatedTask };
      set({ tasks: newTasks });
    } else {
      set({ tasks: [...tasks, updatedTask] });
    }
  },

  // Add log entry (from SSE/WebSocket)
  addLogEntry: (logEntry) => {
    const { selectedTaskId, selectedTaskLogs } = get();

    if (logEntry.taskId === selectedTaskId) {
      set({ selectedTaskLogs: [...selectedTaskLogs, logEntry] });
    }
  },
}));

export default useTaskStore;
