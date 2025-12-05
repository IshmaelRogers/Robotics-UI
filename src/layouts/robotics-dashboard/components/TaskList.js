/*!
 * Robotics Dashboard - Task List Component
 * Displays filterable list of all tasks with status indicators
 */

import React, { useMemo } from "react";
import PropTypes from "prop-types";

// MUI components
import { Stack, Box, Skeleton, Tooltip, Chip } from "@mui/material";

// Vision UI components
import VuiBox from "components/VuiBox";
import VuiTypography from "components/VuiTypography";

// Icons
import { IoTime, IoWarning, IoCheckmarkCircle, IoEllipsisHorizontal } from "react-icons/io5";

// Store
import useTaskStore, { TASK_STATUS, STATUS_COLORS, AGENTS } from "state/taskStore";

// Helper function to format time ago
const formatTimeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) return `${diffDays}d ago`;
  if (diffHours > 0) return `${diffHours}h ago`;
  if (diffMinutes > 0) return `${diffMinutes}m ago`;
  return "just now";
};

// Status icon component
const StatusIcon = ({ status }) => {
  const iconProps = { size: 14, color: STATUS_COLORS[status] };

  switch (status) {
    case TASK_STATUS.COMPLETED:
      return <IoCheckmarkCircle {...iconProps} />;
    case TASK_STATUS.FAILED:
      return <IoWarning {...iconProps} />;
    case TASK_STATUS.IN_PROGRESS:
      return (
        <Box
          sx={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            border: `2px solid ${STATUS_COLORS[status]}`,
            borderTopColor: "transparent",
            animation: "spin 1s linear infinite",
            "@keyframes spin": {
              "0%": { transform: "rotate(0deg)" },
              "100%": { transform: "rotate(360deg)" },
            },
          }}
        />
      );
    case TASK_STATUS.ASSIGNED:
      return (
        <Box
          sx={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: STATUS_COLORS[status],
          }}
        />
      );
    default:
      return <IoEllipsisHorizontal {...iconProps} />;
  }
};

StatusIcon.propTypes = {
  status: PropTypes.string.isRequired,
};

// Status pill component
const StatusPill = ({ status }) => (
  <Chip
    label={status.replace("_", " ").toUpperCase()}
    size="small"
    sx={{
      backgroundColor: `${STATUS_COLORS[status]}20`,
      color: STATUS_COLORS[status],
      borderRadius: "4px",
      fontSize: "9px",
      fontWeight: 600,
      height: "18px",
      "& .MuiChip-label": {
        padding: "0 6px",
      },
    }}
  />
);

StatusPill.propTypes = {
  status: PropTypes.string.isRequired,
};

// Agent tag component
const AgentTag = ({ agent }) => {
  const agentConfig = AGENTS[agent];
  if (!agentConfig) return null;

  return (
    <Tooltip title={agentConfig.name} placement="top">
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "4px",
          backgroundColor: `${agentConfig.color}20`,
          borderRadius: "4px",
          padding: "2px 6px",
        }}
      >
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: "2px",
            backgroundColor: agentConfig.color,
          }}
        />
        <VuiTypography
          variant="caption"
          sx={{ fontSize: "9px", color: agentConfig.color, fontWeight: 500 }}
        >
          {agentConfig.name.split(" ")[0]}
        </VuiTypography>
      </Box>
    </Tooltip>
  );
};

AgentTag.propTypes = {
  agent: PropTypes.string,
};

// Single task row component
const TaskRow = ({ task, isSelected, onClick }) => (
  <Box
    onClick={() => onClick(task.id)}
    sx={{
      display: "flex",
      flexDirection: "column",
      padding: "12px",
      borderRadius: "8px",
      cursor: "pointer",
      backgroundColor: isSelected ? "rgba(59, 130, 246, 0.15)" : "rgba(255, 255, 255, 0.02)",
      border: isSelected
        ? "1px solid rgba(59, 130, 246, 0.5)"
        : "1px solid rgba(255, 255, 255, 0.05)",
      transition: "all 0.2s ease",
      "&:hover": {
        backgroundColor: isSelected ? "rgba(59, 130, 246, 0.2)" : "rgba(255, 255, 255, 0.05)",
        borderColor: isSelected ? "rgba(59, 130, 246, 0.7)" : "rgba(255, 255, 255, 0.1)",
      },
    }}
  >
    {/* Top row: ID, Status Icon, Time */}
    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
      <Stack direction="row" spacing={1} alignItems="center">
        <VuiTypography
          variant="caption"
          color="text"
          sx={{ fontSize: "10px", fontFamily: "monospace" }}
        >
          #{task.id}
        </VuiTypography>
        <StatusIcon status={task.status} />
      </Stack>
      <Stack direction="row" spacing={0.5} alignItems="center">
        <IoTime size={10} color="#6B7280" />
        <VuiTypography variant="caption" color="text" sx={{ fontSize: "10px" }}>
          {formatTimeAgo(task.createdAt)}
        </VuiTypography>
      </Stack>
    </Stack>

    {/* Description */}
    <VuiTypography
      variant="caption"
      color="white"
      fontWeight="medium"
      sx={{
        fontSize: "12px",
        lineHeight: 1.4,
        mb: 1,
        display: "-webkit-box",
        WebkitLineClamp: 2,
        WebkitBoxOrient: "vertical",
        overflow: "hidden",
      }}
    >
      {task.description}
    </VuiTypography>

    {/* Bottom row: Status pill, Agent tag */}
    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
      <StatusPill status={task.status} />
      {task.agent && <AgentTag agent={task.agent} />}
      {task.retryCount > 0 && (
        <VuiTypography variant="caption" color="warning" sx={{ fontSize: "9px" }}>
          Retry #{task.retryCount}
        </VuiTypography>
      )}
    </Stack>
  </Box>
);

TaskRow.propTypes = {
  task: PropTypes.object.isRequired,
  isSelected: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
};

// Loading skeleton
const TaskSkeleton = () => (
  <Box sx={{ padding: "12px" }}>
    <Skeleton
      variant="rectangular"
      height={80}
      sx={{ backgroundColor: "rgba(255,255,255,0.05)", borderRadius: "8px" }}
    />
  </Box>
);

// Empty state
const EmptyState = () => (
  <VuiBox
    display="flex"
    flexDirection="column"
    alignItems="center"
    justifyContent="center"
    py={4}
    sx={{ opacity: 0.5 }}
  >
    <IoEllipsisHorizontal size={32} color="#6B7280" />
    <VuiTypography variant="caption" color="text" mt={1}>
      No tasks match your filters
    </VuiTypography>
  </VuiBox>
);

// Main component
const TaskList = ({ maxHeight = "calc(100vh - 450px)" }) => {
  const { selectedTaskId, setSelectedTask, isLoading, getFilteredTasks } = useTaskStore();

  const filteredTasks = useMemo(() => getFilteredTasks(), [getFilteredTasks]);

  // Sort tasks: in_progress first, then by creation date (newest first)
  const sortedTasks = useMemo(() => {
    return [...filteredTasks].sort((a, b) => {
      // Priority order
      const statusOrder = {
        [TASK_STATUS.IN_PROGRESS]: 0,
        [TASK_STATUS.ASSIGNED]: 1,
        [TASK_STATUS.PENDING]: 2,
        [TASK_STATUS.FAILED]: 3,
        [TASK_STATUS.COMPLETED]: 4,
      };

      const orderDiff = statusOrder[a.status] - statusOrder[b.status];
      if (orderDiff !== 0) return orderDiff;

      // Then by date (newest first)
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [filteredTasks]);

  return (
    <VuiBox>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
        <VuiTypography variant="button" color="white" fontWeight="bold">
          TASKS
        </VuiTypography>
        <VuiTypography variant="caption" color="text" sx={{ fontSize: "11px" }}>
          {sortedTasks.length} task{sortedTasks.length !== 1 ? "s" : ""}
        </VuiTypography>
      </Stack>

      {/* Task list */}
      <Box
        sx={{
          maxHeight,
          overflowY: "auto",
          overflowX: "hidden",
          pr: 0.5,
          // Custom scrollbar
          "&::-webkit-scrollbar": {
            width: "6px",
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: "rgba(255, 255, 255, 0.02)",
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
        {isLoading ? (
          <Stack spacing={1}>
            {[1, 2, 3].map((i) => (
              <TaskSkeleton key={i} />
            ))}
          </Stack>
        ) : sortedTasks.length === 0 ? (
          <EmptyState />
        ) : (
          <Stack spacing={1}>
            {sortedTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                isSelected={selectedTaskId === task.id}
                onClick={setSelectedTask}
              />
            ))}
          </Stack>
        )}
      </Box>
    </VuiBox>
  );
};

TaskList.propTypes = {
  maxHeight: PropTypes.string,
};

export default TaskList;
