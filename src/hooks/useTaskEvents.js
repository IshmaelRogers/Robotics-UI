/*!
 * Robotics Dashboard - Task Events Hook
 * Handles SSE/WebSocket connections and polling for task updates
 */

import { useEffect, useRef, useCallback } from "react";
import useTaskStore from "state/taskStore";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";
const SSE_ENDPOINT = `${API_BASE_URL}/events/tasks`;
const POLL_INTERVAL = 2000; // 2 seconds

/**
 * Custom hook for managing task event streams and polling
 * Supports SSE (Server-Sent Events), WebSocket, and fallback polling
 */
const useTaskEvents = (options = {}) => {
  const {
    enableSSE = true,
    enablePolling = true,
    pollInterval = POLL_INTERVAL,
    autoReconnect = true,
    reconnectDelay = 3000,
  } = options;

  const eventSourceRef = useRef(null);
  const pollIntervalRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  const { updateTask, addLogEntry, fetchTasks, setConnected, useMockData } = useTaskStore();

  // Handle incoming SSE message
  const handleSSEMessage = useCallback(
    (event) => {
      try {
        const data = JSON.parse(event.data);

        switch (data.type) {
          case "task_update":
            updateTask(data.task);
            break;
          case "task_created":
            updateTask(data.task);
            break;
          case "task_log":
            addLogEntry(data.log);
            break;
          case "agent_status":
            useTaskStore.getState().setAgentStatus(data.status);
            break;
          default:
            console.log("Unknown event type:", data.type);
        }
      } catch (error) {
        console.error("Error parsing SSE message:", error);
      }
    },
    [updateTask, addLogEntry]
  );

  // Connect to SSE endpoint
  const connectSSE = useCallback(() => {
    if (useMockData || !enableSSE) {
      return;
    }

    // Close existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    try {
      const eventSource = new EventSource(SSE_ENDPOINT);

      eventSource.onopen = () => {
        console.log("SSE connection established");
        setConnected(true);
      };

      eventSource.onmessage = handleSSEMessage;

      eventSource.onerror = (error) => {
        console.error("SSE connection error:", error);
        setConnected(false);
        eventSource.close();

        // Auto-reconnect
        if (autoReconnect) {
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log("Attempting SSE reconnection...");
            connectSSE();
          }, reconnectDelay);
        }
      };

      eventSourceRef.current = eventSource;
    } catch (error) {
      console.error("Failed to create SSE connection:", error);
      setConnected(false);
    }
  }, [useMockData, enableSSE, handleSSEMessage, setConnected, autoReconnect, reconnectDelay]);

  // Start polling for updates
  const startPolling = useCallback(() => {
    if (!enablePolling) {
      return;
    }

    // Clear existing interval
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }

    // Initial fetch
    fetchTasks();

    // Set up polling interval
    pollIntervalRef.current = setInterval(() => {
      fetchTasks();
    }, pollInterval);
  }, [enablePolling, pollInterval, fetchTasks]);

  // Stop polling
  const stopPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  }, []);

  // Disconnect SSE
  const disconnectSSE = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
  }, []);

  // Manual refresh
  const refresh = useCallback(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Initialize on mount
  useEffect(() => {
    // Try SSE first, fallback to polling
    if (enableSSE && !useMockData) {
      connectSSE();
    }

    // Always enable polling as fallback or primary
    if (enablePolling) {
      startPolling();
    }

    // Cleanup on unmount
    return () => {
      disconnectSSE();
      stopPolling();
    };
  }, [connectSSE, startPolling, disconnectSSE, stopPolling, enableSSE, enablePolling, useMockData]);

  return {
    refresh,
    connectSSE,
    disconnectSSE,
    startPolling,
    stopPolling,
  };
};

export default useTaskEvents;
