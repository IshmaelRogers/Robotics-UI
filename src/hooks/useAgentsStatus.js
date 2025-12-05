/*!
 * Robotics Dashboard - Agent Status Hook
 * Manages real-time agent status monitoring
 */

import { useEffect, useCallback, useRef } from "react";
import useTaskStore, { AGENT_STATUS } from "state/taskStore";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";
const STATUS_POLL_INTERVAL = 5000; // 5 seconds

/**
 * Custom hook for monitoring agent status
 * Provides real-time status updates for all specialist agents
 */
const useAgentsStatus = (options = {}) => {
  const { pollInterval = STATUS_POLL_INTERVAL, autoStart = true } = options;

  const pollIntervalRef = useRef(null);

  const { agentStatus, fetchAgentStatus, useMockData, setAgentStatus } = useTaskStore();

  // Check individual agent health
  const checkAgentHealth = useCallback(
    async (agentName) => {
      if (useMockData) {
        return true;
      }

      try {
        const response = await fetch(`http://mcp-${agentName}:9000/health`, {
          method: "GET",
          timeout: 5000,
        });
        return response.ok;
      } catch (error) {
        return false;
      }
    },
    [useMockData]
  );

  // Trigger work on specific agent
  const triggerAgentWork = useCallback(
    async (agentName) => {
      if (useMockData) {
        // Simulate agent working
        setAgentStatus({
          ...agentStatus,
          [agentName]: { status: AGENT_STATUS.WORKING, lastUpdate: new Date().toISOString() },
        });

        // Simulate work completion after 3 seconds
        setTimeout(() => {
          const currentStatus = useTaskStore.getState().agentStatus;
          setAgentStatus({
            ...currentStatus,
            [agentName]: { status: AGENT_STATUS.IDLE, lastUpdate: new Date().toISOString() },
          });
        }, 3000);

        return { success: true };
      }

      try {
        const portMap = {
          ros2_control: 9001,
          behavior_tree: 9002,
          nav2: 9003,
          moveit2: 9004,
          cv: 9005,
          integration: 9006,
          validation: 9007,
        };

        const port = portMap[agentName] || 9000;
        const response = await fetch(`http://mcp-${agentName}:${port}/work`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });

        if (!response.ok) {
          throw new Error(`Agent ${agentName} work request failed`);
        }

        return await response.json();
      } catch (error) {
        console.error(`Failed to trigger work on agent ${agentName}:`, error);
        throw error;
      }
    },
    [useMockData, agentStatus, setAgentStatus]
  );

  // Start polling for agent status
  const startPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }

    // Initial fetch
    fetchAgentStatus();

    // Set up polling
    pollIntervalRef.current = setInterval(() => {
      fetchAgentStatus();
    }, pollInterval);
  }, [fetchAgentStatus, pollInterval]);

  // Stop polling
  const stopPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  }, []);

  // Manual refresh
  const refresh = useCallback(() => {
    fetchAgentStatus();
  }, [fetchAgentStatus]);

  // Get agent by status
  const getAgentsByStatus = useCallback(
    (status) => {
      return Object.entries(agentStatus)
        .filter(([_, info]) => info.status === status)
        .map(([name]) => name);
    },
    [agentStatus]
  );

  // Get counts by status
  const getStatusCounts = useCallback(() => {
    const counts = {
      [AGENT_STATUS.IDLE]: 0,
      [AGENT_STATUS.WORKING]: 0,
      [AGENT_STATUS.ERROR]: 0,
    };

    Object.values(agentStatus).forEach((info) => {
      if (counts[info.status] !== undefined) {
        counts[info.status]++;
      }
    });

    return counts;
  }, [agentStatus]);

  // Initialize on mount
  useEffect(() => {
    if (autoStart) {
      startPolling();
    }

    return () => {
      stopPolling();
    };
  }, [autoStart, startPolling, stopPolling]);

  return {
    agentStatus,
    refresh,
    startPolling,
    stopPolling,
    checkAgentHealth,
    triggerAgentWork,
    getAgentsByStatus,
    getStatusCounts,
  };
};

export default useAgentsStatus;
