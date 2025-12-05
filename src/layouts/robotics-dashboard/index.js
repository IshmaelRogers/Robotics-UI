/*!
 * Robotics Dashboard - Main Layout
 * Split-pane layout with sidebar and main content area
 */

import React, { useEffect, useState, useCallback } from "react";

// Styles
import "./robotics.css";

// MUI components
import { Box, Card } from "@mui/material";

// Vision UI components
import VuiBox from "components/VuiBox";

// Dashboard components
import Sidebar from "./components/Sidebar";
import TaskLog from "./components/TaskLog";

// Hooks
import useTaskEvents from "hooks/useTaskEvents";
import useAgentsStatus from "hooks/useAgentsStatus";

// Store
import useTaskStore from "state/taskStore";

// Constants
const SIDEBAR_WIDTH = 320;
const MIN_MAIN_PANEL_WIDTH = 400;
const DIVIDER_WIDTH = 4;

// Resizable divider component
const ResizeDivider = ({ onMouseDown }) => (
  <Box
    onMouseDown={onMouseDown}
    sx={{
      width: `${DIVIDER_WIDTH}px`,
      cursor: "col-resize",
      backgroundColor: "rgba(255, 255, 255, 0.06)",
      transition: "background-color 0.2s ease",
      "&:hover": {
        backgroundColor: "rgba(59, 130, 246, 0.5)",
      },
      "&:active": {
        backgroundColor: "rgba(59, 130, 246, 0.7)",
      },
    }}
  />
);

// Main Dashboard Component
function RoboticsDashboard() {
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_WIDTH);
  const [isResizing, setIsResizing] = useState(false);

  // Initialize data fetching hooks
  useTaskEvents({ enableSSE: true, enablePolling: true, pollInterval: 2000 });
  useAgentsStatus({ pollInterval: 5000, autoStart: true });

  // Initial data load
  const { fetchTasks, fetchAgentStatus } = useTaskStore();

  useEffect(() => {
    fetchTasks();
    fetchAgentStatus();
  }, [fetchTasks, fetchAgentStatus]);

  // Handle resize drag
  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  const handleMouseMove = useCallback(
    (e) => {
      if (!isResizing) return;

      const newWidth = e.clientX;
      const maxWidth = window.innerWidth - MIN_MAIN_PANEL_WIDTH;

      if (newWidth >= 250 && newWidth <= maxWidth) {
        setSidebarWidth(newWidth);
      }
    },
    [isResizing]
  );

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
  }, []);

  // Add/remove event listeners for resize
  useEffect(() => {
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    } else {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, handleMouseMove, handleMouseUp]);

  return (
    <Box
      sx={{
        display: "flex",
        height: "100vh",
        width: "100vw",
        overflow: "hidden",
        backgroundColor: "#0D1117",
      }}
    >
      {/* Left Sidebar */}
      <Sidebar width={sidebarWidth} />

      {/* Resize Divider */}
      <ResizeDivider onMouseDown={handleMouseDown} />

      {/* Main Content Panel */}
      <Box
        sx={{
          flex: 1,
          height: "100vh",
          backgroundColor: "#1F2937",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Main Panel Content */}
        <VuiBox
          sx={{
            flex: 1,
            padding: "24px",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Card
            sx={{
              flex: 1,
              backgroundColor: "rgba(0, 0, 0, 0.2)",
              backdropFilter: "blur(10px)",
              borderRadius: "16px",
              border: "1px solid rgba(255, 255, 255, 0.05)",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <TaskLog />
          </Card>
        </VuiBox>

        {/* Status Bar */}
        <Box
          sx={{
            flexShrink: 0,
            height: "28px",
            backgroundColor: "rgba(0, 0, 0, 0.3)",
            borderTop: "1px solid rgba(255, 255, 255, 0.05)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 2,
          }}
        >
          <StatusBarContent />
        </Box>
      </Box>
    </Box>
  );
}

// Status bar content
const StatusBarContent = () => {
  const { tasks, isConnected, useMockData } = useTaskStore();

  const completedCount = tasks.filter((t) => t.status === "completed").length;
  const inProgressCount = tasks.filter((t) => t.status === "in_progress").length;
  const failedCount = tasks.filter((t) => t.status === "failed").length;

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <StatusItem
          label="Total"
          value={tasks.length}
          color="#6B7280"
        />
        <StatusItem
          label="Completed"
          value={completedCount}
          color="#22C55E"
        />
        <StatusItem
          label="In Progress"
          value={inProgressCount}
          color="#EAB308"
        />
        <StatusItem
          label="Failed"
          value={failedCount}
          color="#EF4444"
        />
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {useMockData && (
          <Box
            sx={{
              fontSize: "10px",
              color: "#EAB308",
              backgroundColor: "rgba(234, 179, 8, 0.1)",
              padding: "2px 6px",
              borderRadius: "3px",
            }}
          >
            MOCK DATA
          </Box>
        )}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            fontSize: "10px",
            color: isConnected ? "#22C55E" : "#EF4444",
          }}
        >
          <Box
            sx={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              backgroundColor: isConnected ? "#22C55E" : "#EF4444",
            }}
          />
          {isConnected ? "Connected" : "Disconnected"}
        </Box>
      </Box>
    </>
  );
};

// Status bar item
const StatusItem = ({ label, value, color }) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      gap: 0.5,
      fontSize: "10px",
      color: "#9CA3AF",
    }}
  >
    <span>{label}:</span>
    <span style={{ color, fontWeight: 600 }}>{value}</span>
  </Box>
);

export default RoboticsDashboard;
