/*!
 * Robotics Dashboard - Filters Component
 * Task status filter buttons
 */

import React from "react";
import PropTypes from "prop-types";

// MUI components
import { Stack, Box, Chip } from "@mui/material";

// Vision UI components
import VuiBox from "components/VuiBox";
import VuiTypography from "components/VuiTypography";

// Store
import useTaskStore, { TASK_STATUS, STATUS_COLORS } from "state/taskStore";

// Filter configurations
const FILTERS = [
  { key: "all", label: "All", color: "#6B7280" },
  { key: TASK_STATUS.PENDING, label: "Pending", color: STATUS_COLORS[TASK_STATUS.PENDING] },
  { key: TASK_STATUS.ASSIGNED, label: "Assigned", color: STATUS_COLORS[TASK_STATUS.ASSIGNED] },
  { key: TASK_STATUS.IN_PROGRESS, label: "In Progress", color: STATUS_COLORS[TASK_STATUS.IN_PROGRESS] },
  { key: TASK_STATUS.COMPLETED, label: "Completed", color: STATUS_COLORS[TASK_STATUS.COMPLETED] },
  { key: TASK_STATUS.FAILED, label: "Failed", color: STATUS_COLORS[TASK_STATUS.FAILED] },
];

// Filter chip component
const FilterChip = ({ filterKey, label, color, isSelected, count, onClick }) => (
  <Chip
    label={
      <Stack direction="row" spacing={0.5} alignItems="center">
        <span>{label}</span>
        {count !== undefined && (
          <Box
            component="span"
            sx={{
              backgroundColor: isSelected ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.1)",
              borderRadius: "4px",
              padding: "0 4px",
              fontSize: "10px",
              minWidth: "16px",
              textAlign: "center",
            }}
          >
            {count}
          </Box>
        )}
      </Stack>
    }
    onClick={onClick}
    size="small"
    sx={{
      backgroundColor: isSelected ? color : "rgba(255, 255, 255, 0.05)",
      color: isSelected ? "#fff" : "#9CA3AF",
      borderRadius: "6px",
      fontSize: "11px",
      fontWeight: isSelected ? 600 : 400,
      height: "26px",
      border: isSelected ? `1px solid ${color}` : "1px solid rgba(255, 255, 255, 0.1)",
      transition: "all 0.2s ease",
      "&:hover": {
        backgroundColor: isSelected ? color : "rgba(255, 255, 255, 0.1)",
        borderColor: color,
      },
      "& .MuiChip-label": {
        padding: "0 8px",
      },
    }}
  />
);

FilterChip.propTypes = {
  filterKey: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  color: PropTypes.string.isRequired,
  isSelected: PropTypes.bool.isRequired,
  count: PropTypes.number,
  onClick: PropTypes.func.isRequired,
};

// Main component
const Filters = ({ showCounts = true }) => {
  const { filter, setFilter, tasks } = useTaskStore();

  // Calculate counts for each filter
  const getCounts = () => {
    const counts = { all: tasks.length };
    Object.values(TASK_STATUS).forEach((status) => {
      counts[status] = tasks.filter((t) => t.status === status).length;
    });
    return counts;
  };

  const counts = showCounts ? getCounts() : {};

  return (
    <VuiBox>
      {/* Header */}
      <VuiTypography variant="button" color="white" fontWeight="bold" mb={1.5} display="block">
        TASK FILTERS
      </VuiTypography>

      {/* Filter chips */}
      <Stack direction="row" flexWrap="wrap" gap={1}>
        {FILTERS.map((f) => (
          <FilterChip
            key={f.key}
            filterKey={f.key}
            label={f.label}
            color={f.color}
            isSelected={filter === f.key}
            count={showCounts ? counts[f.key] : undefined}
            onClick={() => setFilter(f.key)}
          />
        ))}
      </Stack>
    </VuiBox>
  );
};

Filters.propTypes = {
  showCounts: PropTypes.bool,
};

export default Filters;
