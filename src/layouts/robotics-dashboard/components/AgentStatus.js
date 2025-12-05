/*!
 * Robotics Dashboard - Agent Status Component
 * Displays status of all specialist agents with color-coded indicators
 */

import React from "react";
import PropTypes from "prop-types";

// MUI components
import { Card, Stack, Tooltip, Box, IconButton } from "@mui/material";

// Vision UI components
import VuiBox from "components/VuiBox";
import VuiTypography from "components/VuiTypography";

// Icons
import { IoRefresh } from "react-icons/io5";

// Store and hooks
import useTaskStore, { AGENTS, AGENT_STATUS } from "state/taskStore";
import useAgentsStatus from "hooks/useAgentsStatus";

// Status dot colors
const STATUS_DOT_COLORS = {
  [AGENT_STATUS.IDLE]: "#22C55E",
  [AGENT_STATUS.WORKING]: "#EAB308",
  [AGENT_STATUS.ERROR]: "#EF4444",
};

// Agent icon component
const AgentIcon = ({ color }) => (
  <Box
    sx={{
      width: 16,
      height: 16,
      borderRadius: "4px",
      backgroundColor: color,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  />
);

AgentIcon.propTypes = {
  color: PropTypes.string.isRequired,
};

// Status dot component
const StatusDot = ({ status }) => (
  <Tooltip title={status} placement="top">
    <Box
      sx={{
        width: 8,
        height: 8,
        borderRadius: "50%",
        backgroundColor: STATUS_DOT_COLORS[status] || "#6B7280",
        boxShadow: `0 0 8px ${STATUS_DOT_COLORS[status] || "#6B7280"}`,
        animation: status === AGENT_STATUS.WORKING ? "pulse 1.5s infinite" : "none",
        "@keyframes pulse": {
          "0%": { opacity: 1 },
          "50%": { opacity: 0.5 },
          "100%": { opacity: 1 },
        },
      }}
    />
  </Tooltip>
);

StatusDot.propTypes = {
  status: PropTypes.string.isRequired,
};

// Single agent row
const AgentRow = ({ agentKey, agentConfig, status, onSelect }) => {
  const { agentFilter, setAgentFilter } = useTaskStore();
  const isSelected = agentFilter === agentKey;

  const handleClick = () => {
    if (isSelected) {
      setAgentFilter(null);
    } else {
      setAgentFilter(agentKey);
    }
    if (onSelect) onSelect(agentKey);
  };

  return (
    <Box
      onClick={handleClick}
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "8px 12px",
        borderRadius: "8px",
        cursor: "pointer",
        backgroundColor: isSelected ? "rgba(59, 130, 246, 0.2)" : "transparent",
        border: isSelected ? "1px solid rgba(59, 130, 246, 0.5)" : "1px solid transparent",
        transition: "all 0.2s ease",
        "&:hover": {
          backgroundColor: isSelected ? "rgba(59, 130, 246, 0.3)" : "rgba(255, 255, 255, 0.05)",
        },
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        <AgentIcon color={agentConfig.color} />
        <VuiTypography
          variant="caption"
          color="white"
          fontWeight={isSelected ? "bold" : "regular"}
          sx={{ fontSize: "12px" }}
        >
          {agentConfig.name}
        </VuiTypography>
      </Stack>
      <StatusDot status={status?.status || AGENT_STATUS.IDLE} />
    </Box>
  );
};

AgentRow.propTypes = {
  agentKey: PropTypes.string.isRequired,
  agentConfig: PropTypes.object.isRequired,
  status: PropTypes.object,
  onSelect: PropTypes.func,
};

// Main component
const AgentStatus = ({ onAgentSelect }) => {
  const { agentStatus } = useTaskStore();
  const { refresh, getStatusCounts } = useAgentsStatus();
  const counts = getStatusCounts();

  return (
    <Card
      sx={{
        backgroundColor: "transparent",
        boxShadow: "none",
        borderRadius: "12px",
        padding: 0,
      }}
    >
      <VuiBox>
        {/* Header */}
        <VuiBox
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <VuiTypography variant="button" color="white" fontWeight="bold">
            AGENTS
          </VuiTypography>
          <Stack direction="row" spacing={1} alignItems="center">
            {/* Status summary */}
            <Stack direction="row" spacing={0.5} alignItems="center">
              <StatusDot status={AGENT_STATUS.IDLE} />
              <VuiTypography variant="caption" color="text" sx={{ fontSize: "10px" }}>
                {counts[AGENT_STATUS.IDLE]}
              </VuiTypography>
            </Stack>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <StatusDot status={AGENT_STATUS.WORKING} />
              <VuiTypography variant="caption" color="text" sx={{ fontSize: "10px" }}>
                {counts[AGENT_STATUS.WORKING]}
              </VuiTypography>
            </Stack>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <StatusDot status={AGENT_STATUS.ERROR} />
              <VuiTypography variant="caption" color="text" sx={{ fontSize: "10px" }}>
                {counts[AGENT_STATUS.ERROR]}
              </VuiTypography>
            </Stack>
            <IconButton
              size="small"
              onClick={refresh}
              sx={{
                color: "#9CA3AF",
                padding: "4px",
                "&:hover": { color: "#fff" },
              }}
            >
              <IoRefresh size={14} />
            </IconButton>
          </Stack>
        </VuiBox>

        {/* Agent list */}
        <Stack spacing={0.5}>
          {Object.entries(AGENTS).map(([key, config]) => (
            <AgentRow
              key={key}
              agentKey={key}
              agentConfig={config}
              status={agentStatus[key]}
              onSelect={onAgentSelect}
            />
          ))}
        </Stack>
      </VuiBox>
    </Card>
  );
};

AgentStatus.propTypes = {
  onAgentSelect: PropTypes.func,
};

export default AgentStatus;
