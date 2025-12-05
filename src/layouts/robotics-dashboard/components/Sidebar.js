/*!
 * Robotics Dashboard - Sidebar Component
 * Main left sidebar with agent status, filters, task list, and controls
 */

import React from "react";
import PropTypes from "prop-types";

// MUI components
import { Box, Divider } from "@mui/material";

// Vision UI components
import VuiBox from "components/VuiBox";
import VuiTypography from "components/VuiTypography";

// Dashboard components
import AgentStatus from "./AgentStatus";
import Filters from "./Filters";
import TaskList from "./TaskList";
import GlobalControls from "./GlobalControls";

// Icons
import { IoHardwareChip } from "react-icons/io5";

// Sidebar header
const SidebarHeader = () => (
  <VuiBox
    display="flex"
    alignItems="center"
    gap={1.5}
    mb={2}
    pb={2}
    sx={{ borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}
  >
    <Box
      sx={{
        width: 36,
        height: 36,
        borderRadius: "8px",
        background: "linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <IoHardwareChip size={20} color="#fff" />
    </Box>
    <VuiBox>
      <VuiTypography variant="button" color="white" fontWeight="bold" sx={{ lineHeight: 1.2 }}>
        Bit Cloud
      </VuiTypography>
      <VuiTypography variant="caption" color="text" sx={{ fontSize: "10px" }}>
        ROS 2 Orchestrator
      </VuiTypography>
    </VuiBox>
  </VuiBox>
);

// Section divider
const SectionDivider = () => (
  <Divider
    sx={{
      my: 2,
      borderColor: "rgba(255, 255, 255, 0.06)",
    }}
  />
);

// Main Sidebar component
const Sidebar = ({ width = 300 }) => {
  return (
    <Box
      sx={{
        width: width,
        minWidth: width,
        height: "100vh",
        backgroundColor: "#111827",
        borderRight: "1px solid rgba(255, 255, 255, 0.06)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Scrollable content area */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          padding: "16px",
          // Custom scrollbar
          "&::-webkit-scrollbar": {
            width: "6px",
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: "transparent",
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
        {/* Header */}
        <SidebarHeader />

        {/* Agent Status */}
        <AgentStatus />

        <SectionDivider />

        {/* Task Filters */}
        <Filters />

        <SectionDivider />

        {/* Task List */}
        <TaskList maxHeight="calc(100vh - 580px)" />
      </Box>

      {/* Fixed bottom section - Global Controls */}
      <Box
        sx={{
          flexShrink: 0,
          padding: "16px",
          borderTop: "1px solid rgba(255, 255, 255, 0.06)",
          backgroundColor: "rgba(0, 0, 0, 0.2)",
        }}
      >
        <GlobalControls />
      </Box>
    </Box>
  );
};

Sidebar.propTypes = {
  width: PropTypes.number,
};

export default Sidebar;
