/*!
 * Robotics Dashboard - Task Log Component
 * Displays detailed task information and scrolling log viewer
 */

import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";

// MUI components
import {
  Card,
  Stack,
  Box,
  Divider,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";

// Vision UI components
import VuiBox from "components/VuiBox";
import VuiTypography from "components/VuiTypography";
import VuiButton from "components/VuiButton";

// Icons
import {
  IoRefresh,
  IoPlay,
  IoSwapHorizontal,
  IoClose,
  IoDocument,
  IoTime,
  IoGitBranch,
  IoWarning,
  IoCheckmarkCircle,
  IoInformationCircle,
  IoBug,
} from "react-icons/io5";

// Store
import useTaskStore, { TASK_STATUS, STATUS_COLORS, AGENTS } from "state/taskStore";

// Log level colors and icons
const LOG_LEVELS = {
  INFO: { color: "#3B82F6", icon: IoInformationCircle },
  WARN: { color: "#EAB308", icon: IoWarning },
  ERROR: { color: "#EF4444", icon: IoWarning },
  DEBUG: { color: "#8B5CF6", icon: IoBug },
  SUCCESS: { color: "#22C55E", icon: IoCheckmarkCircle },
};

// Format timestamp
const formatTimestamp = (isoString) => {
  const date = new Date(isoString);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
};

// Format full date
const formatFullDate = (isoString) => {
  const date = new Date(isoString);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
};

// Log entry component
const LogEntry = ({ log }) => {
  const levelConfig = LOG_LEVELS[log.level] || LOG_LEVELS.INFO;
  const IconComponent = levelConfig.icon;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "flex-start",
        gap: 1,
        padding: "6px 8px",
        borderRadius: "4px",
        backgroundColor: "rgba(0, 0, 0, 0.2)",
        fontFamily: "monospace",
        fontSize: "11px",
        "&:hover": {
          backgroundColor: "rgba(0, 0, 0, 0.3)",
        },
      }}
    >
      <VuiTypography
        variant="caption"
        sx={{ color: "#6B7280", fontSize: "10px", minWidth: "65px", fontFamily: "monospace" }}
      >
        {formatTimestamp(log.timestamp)}
      </VuiTypography>
      <IconComponent size={12} color={levelConfig.color} style={{ marginTop: 2, flexShrink: 0 }} />
      <VuiTypography
        variant="caption"
        sx={{
          color: levelConfig.color,
          fontSize: "10px",
          fontWeight: 600,
          minWidth: "40px",
          fontFamily: "monospace",
        }}
      >
        {log.level}
      </VuiTypography>
      <VuiTypography
        variant="caption"
        sx={{ color: "#E5E7EB", fontSize: "11px", fontFamily: "monospace", wordBreak: "break-word" }}
      >
        {log.message}
      </VuiTypography>
    </Box>
  );
};

LogEntry.propTypes = {
  log: PropTypes.object.isRequired,
};

// Task details section
const TaskDetails = ({ task }) => {
  const agentConfig = task.agent ? AGENTS[task.agent] : null;

  return (
    <Box
      sx={{
        backgroundColor: "rgba(0, 0, 0, 0.2)",
        borderRadius: "8px",
        padding: "12px",
        mb: 2,
      }}
    >
      <Stack spacing={1.5}>
        {/* ID and Status */}
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" spacing={1} alignItems="center">
            <IoDocument size={14} color="#6B7280" />
            <VuiTypography variant="caption" color="text" sx={{ fontFamily: "monospace" }}>
              Task #{task.id}
            </VuiTypography>
          </Stack>
          <Box
            sx={{
              backgroundColor: `${STATUS_COLORS[task.status]}20`,
              color: STATUS_COLORS[task.status],
              borderRadius: "4px",
              padding: "2px 8px",
              fontSize: "10px",
              fontWeight: 600,
            }}
          >
            {task.status.replace("_", " ").toUpperCase()}
          </Box>
        </Stack>

        {/* Description */}
        <VuiTypography variant="caption" color="white" fontWeight="medium">
          {task.description}
        </VuiTypography>

        <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.1)" }} />

        {/* Agent */}
        {agentConfig && (
          <Stack direction="row" spacing={1} alignItems="center">
            <Box
              sx={{
                width: 12,
                height: 12,
                borderRadius: "3px",
                backgroundColor: agentConfig.color,
              }}
            />
            <VuiTypography variant="caption" color="text">
              Assigned to:{" "}
              <span style={{ color: agentConfig.color, fontWeight: 600 }}>{agentConfig.name}</span>
            </VuiTypography>
          </Stack>
        )}

        {/* Timestamps */}
        <Stack direction="row" spacing={2}>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <IoTime size={12} color="#6B7280" />
            <VuiTypography variant="caption" color="text" sx={{ fontSize: "10px" }}>
              Created: {formatFullDate(task.createdAt)}
            </VuiTypography>
          </Stack>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <IoTime size={12} color="#6B7280" />
            <VuiTypography variant="caption" color="text" sx={{ fontSize: "10px" }}>
              Updated: {formatFullDate(task.updatedAt)}
            </VuiTypography>
          </Stack>
        </Stack>

        {/* Dependencies */}
        {task.dependencies && task.dependencies.length > 0 && (
          <Stack direction="row" spacing={0.5} alignItems="center">
            <IoGitBranch size={12} color="#6B7280" />
            <VuiTypography variant="caption" color="text" sx={{ fontSize: "10px" }}>
              Dependencies: {task.dependencies.map((d) => `#${d}`).join(", ")}
            </VuiTypography>
          </Stack>
        )}

        {/* Retry count */}
        {task.retryCount > 0 && (
          <VuiTypography variant="caption" color="warning" sx={{ fontSize: "10px" }}>
            Retry attempts: {task.retryCount}
          </VuiTypography>
        )}

        {/* Error message */}
        {task.error && (
          <Box
            sx={{
              backgroundColor: "rgba(239, 68, 68, 0.1)",
              borderRadius: "4px",
              padding: "8px",
              border: "1px solid rgba(239, 68, 68, 0.3)",
            }}
          >
            <VuiTypography variant="caption" color="error" sx={{ fontSize: "11px" }}>
              Error: {task.error}
            </VuiTypography>
          </Box>
        )}
      </Stack>
    </Box>
  );
};

TaskDetails.propTypes = {
  task: PropTypes.object.isRequired,
};

// Reassign dialog
const ReassignDialog = ({ open, onClose, task, onReassign }) => {
  const [selectedAgent, setSelectedAgent] = useState(task?.agent || "");

  const handleReassign = () => {
    onReassign(selectedAgent);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          backgroundColor: "#1F2937",
          borderRadius: "12px",
          minWidth: "300px",
        },
      }}
    >
      <DialogTitle sx={{ color: "#fff", fontSize: "14px" }}>Reassign Task</DialogTitle>
      <DialogContent>
        <FormControl fullWidth size="small" sx={{ mt: 1 }}>
          <InputLabel sx={{ color: "#9CA3AF" }}>Select Agent</InputLabel>
          <Select
            value={selectedAgent}
            onChange={(e) => setSelectedAgent(e.target.value)}
            label="Select Agent"
            sx={{
              color: "#fff",
              ".MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.2)" },
              "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.4)" },
            }}
          >
            {Object.entries(AGENTS).map(([key, config]) => (
              <MenuItem key={key} value={key}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: "3px",
                      backgroundColor: config.color,
                    }}
                  />
                  <span>{config.name}</span>
                </Stack>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions sx={{ padding: "16px" }}>
        <VuiButton color="secondary" size="small" onClick={onClose}>
          Cancel
        </VuiButton>
        <VuiButton color="info" size="small" onClick={handleReassign} disabled={!selectedAgent}>
          Reassign
        </VuiButton>
      </DialogActions>
    </Dialog>
  );
};

ReassignDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  task: PropTypes.object,
  onReassign: PropTypes.func.isRequired,
};

// Empty state for main panel
const EmptyMainPanel = () => (
  <VuiBox
    display="flex"
    flexDirection="column"
    alignItems="center"
    justifyContent="center"
    height="100%"
    sx={{ opacity: 0.5 }}
  >
    <IoDocument size={48} color="#6B7280" />
    <VuiTypography variant="button" color="text" mt={2}>
      Select a task to view details
    </VuiTypography>
    <VuiTypography variant="caption" color="text" mt={1}>
      Click on any task in the sidebar to view its logs and information
    </VuiTypography>
  </VuiBox>
);

// Main component
const TaskLog = () => {
  const { getSelectedTask, selectedTaskLogs, fetchTaskLogs, retryTask, reassignTask } =
    useTaskStore();
  const task = getSelectedTask();
  const logContainerRef = useRef(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [reassignOpen, setReassignOpen] = useState(false);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (autoScroll && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [selectedTaskLogs, autoScroll]);

  // Refresh logs every second
  useEffect(() => {
    if (!task) return;

    const interval = setInterval(() => {
      fetchTaskLogs(task.id);
    }, 1000);

    return () => clearInterval(interval);
  }, [task, fetchTaskLogs]);

  if (!task) {
    return <EmptyMainPanel />;
  }

  const handleRetry = async () => {
    try {
      await retryTask(task.id);
    } catch (error) {
      console.error("Failed to retry task:", error);
    }
  };

  const handleReassign = async (newAgent) => {
    try {
      await reassignTask(task.id, newAgent);
    } catch (error) {
      console.error("Failed to reassign task:", error);
    }
  };

  const handleRefresh = () => {
    fetchTaskLogs(task.id);
  };

  return (
    <VuiBox height="100%" display="flex" flexDirection="column">
      {/* Header */}
      <VuiBox
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
        flexShrink={0}
      >
        <VuiTypography variant="lg" color="white" fontWeight="bold">
          Task Details
        </VuiTypography>
        <Stack direction="row" spacing={1}>
          {task.status === TASK_STATUS.FAILED && (
            <Tooltip title="Retry Task">
              <IconButton
                size="small"
                onClick={handleRetry}
                sx={{
                  color: "#EAB308",
                  backgroundColor: "rgba(234, 179, 8, 0.1)",
                  "&:hover": { backgroundColor: "rgba(234, 179, 8, 0.2)" },
                }}
              >
                <IoPlay size={16} />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Reassign Task">
            <IconButton
              size="small"
              onClick={() => setReassignOpen(true)}
              sx={{
                color: "#3B82F6",
                backgroundColor: "rgba(59, 130, 246, 0.1)",
                "&:hover": { backgroundColor: "rgba(59, 130, 246, 0.2)" },
              }}
            >
              <IoSwapHorizontal size={16} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Refresh Logs">
            <IconButton
              size="small"
              onClick={handleRefresh}
              sx={{
                color: "#9CA3AF",
                "&:hover": { color: "#fff" },
              }}
            >
              <IoRefresh size={16} />
            </IconButton>
          </Tooltip>
        </Stack>
      </VuiBox>

      {/* Task details */}
      <TaskDetails task={task} />

      {/* Log viewer header */}
      <VuiBox
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={1}
        flexShrink={0}
      >
        <VuiTypography variant="button" color="text" fontWeight="bold">
          LOGS
        </VuiTypography>
        <VuiTypography variant="caption" color="text" sx={{ fontSize: "10px" }}>
          {selectedTaskLogs.length} entries
        </VuiTypography>
      </VuiBox>

      {/* Log container */}
      <Box
        ref={logContainerRef}
        sx={{
          flex: 1,
          overflowY: "auto",
          backgroundColor: "rgba(0, 0, 0, 0.3)",
          borderRadius: "8px",
          padding: "8px",
          // Custom scrollbar
          "&::-webkit-scrollbar": {
            width: "6px",
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: "rgba(0, 0, 0, 0.2)",
            borderRadius: "3px",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            borderRadius: "3px",
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.2)",
            },
          },
        }}
      >
        {selectedTaskLogs.length === 0 ? (
          <VuiBox
            display="flex"
            alignItems="center"
            justifyContent="center"
            height="100%"
            sx={{ opacity: 0.5 }}
          >
            <VuiTypography variant="caption" color="text">
              No logs available
            </VuiTypography>
          </VuiBox>
        ) : (
          <Stack spacing={0.5}>
            {selectedTaskLogs.map((log, index) => (
              <LogEntry key={log.id || index} log={log} />
            ))}
          </Stack>
        )}
      </Box>

      {/* JSON viewer */}
      <VuiBox mt={2} flexShrink={0}>
        <VuiTypography variant="button" color="text" fontWeight="bold" mb={1} display="block">
          RAW JSON
        </VuiTypography>
        <Box
          sx={{
            backgroundColor: "rgba(0, 0, 0, 0.3)",
            borderRadius: "8px",
            padding: "12px",
            maxHeight: "150px",
            overflowY: "auto",
            fontFamily: "monospace",
            fontSize: "10px",
            color: "#9CA3AF",
            // Custom scrollbar
            "&::-webkit-scrollbar": {
              width: "6px",
            },
            "&::-webkit-scrollbar-track": {
              backgroundColor: "rgba(0, 0, 0, 0.2)",
              borderRadius: "3px",
            },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              borderRadius: "3px",
            },
          }}
        >
          <pre style={{ margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            {JSON.stringify(task, null, 2)}
          </pre>
        </Box>
      </VuiBox>

      {/* Reassign dialog */}
      <ReassignDialog
        open={reassignOpen}
        onClose={() => setReassignOpen(false)}
        task={task}
        onReassign={handleReassign}
      />
    </VuiBox>
  );
};

export default TaskLog;
