/*!
 * Robotics Dashboard - Global Controls Component
 * Project-level control buttons
 */

import React, { useState } from "react";
import PropTypes from "prop-types";

// MUI components
import {
  Stack,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
} from "@mui/material";

// Vision UI components
import VuiBox from "components/VuiBox";
import VuiTypography from "components/VuiTypography";
import VuiButton from "components/VuiButton";

// Icons
import {
  IoAdd,
  IoFolderOpen,
  IoCog,
  IoCheckmarkCircle,
  IoRefresh,
  IoTrash,
} from "react-icons/io5";

// Store
import useTaskStore from "state/taskStore";
import useTaskEvents from "hooks/useTaskEvents";

// Control button component
const ControlButton = ({ icon: Icon, label, onClick, color = "info", loading = false, disabled = false }) => (
  <VuiButton
    color={color}
    variant="outlined"
    size="small"
    onClick={onClick}
    disabled={loading || disabled}
    fullWidth
    sx={{
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-start",
      gap: 1,
      padding: "8px 12px",
      fontSize: "11px",
      fontWeight: 500,
      textTransform: "none",
      borderColor: "rgba(255, 255, 255, 0.1)",
      "&:hover": {
        borderColor: "rgba(255, 255, 255, 0.3)",
        backgroundColor: "rgba(255, 255, 255, 0.05)",
      },
    }}
  >
    {loading ? <CircularProgress size={14} color="inherit" /> : <Icon size={14} />}
    <span>{label}</span>
  </VuiButton>
);

ControlButton.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
  color: PropTypes.string,
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
};

// Create Task Dialog
const CreateTaskDialog = ({ open, onClose, onCreate }) => {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleCreate = async () => {
    if (!description.trim()) return;

    setLoading(true);
    setError(null);

    try {
      await onCreate(description.trim());
      setDescription("");
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          backgroundColor: "#1F2937",
          borderRadius: "12px",
          minWidth: "400px",
        },
      }}
    >
      <DialogTitle sx={{ color: "#fff", fontSize: "16px" }}>Create New Task</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <TextField
          autoFocus
          fullWidth
          multiline
          rows={3}
          label="Task Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the task to be performed..."
          sx={{
            mt: 1,
            "& .MuiInputBase-root": {
              color: "#fff",
              backgroundColor: "rgba(0, 0, 0, 0.2)",
            },
            "& .MuiInputLabel-root": {
              color: "#9CA3AF",
            },
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "rgba(255, 255, 255, 0.1)",
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "rgba(255, 255, 255, 0.3)",
            },
          }}
        />
      </DialogContent>
      <DialogActions sx={{ padding: "16px" }}>
        <VuiButton color="secondary" size="small" onClick={onClose} disabled={loading}>
          Cancel
        </VuiButton>
        <VuiButton
          color="info"
          size="small"
          onClick={handleCreate}
          disabled={!description.trim() || loading}
        >
          {loading ? <CircularProgress size={14} color="inherit" /> : "Create Task"}
        </VuiButton>
      </DialogActions>
    </Dialog>
  );
};

CreateTaskDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onCreate: PropTypes.func.isRequired,
};

// Load Project Dialog
const LoadProjectDialog = ({ open, onClose, onLoad }) => {
  const [path, setPath] = useState("/workspace/project.yaml");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLoad = async () => {
    if (!path.trim()) return;

    setLoading(true);
    setError(null);

    try {
      await onLoad(path.trim());
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          backgroundColor: "#1F2937",
          borderRadius: "12px",
          minWidth: "400px",
        },
      }}
    >
      <DialogTitle sx={{ color: "#fff", fontSize: "16px" }}>Load Project</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <TextField
          autoFocus
          fullWidth
          label="Project Path"
          value={path}
          onChange={(e) => setPath(e.target.value)}
          placeholder="/workspace/project.yaml"
          sx={{
            mt: 1,
            "& .MuiInputBase-root": {
              color: "#fff",
              backgroundColor: "rgba(0, 0, 0, 0.2)",
              fontFamily: "monospace",
            },
            "& .MuiInputLabel-root": {
              color: "#9CA3AF",
            },
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "rgba(255, 255, 255, 0.1)",
            },
          }}
        />
      </DialogContent>
      <DialogActions sx={{ padding: "16px" }}>
        <VuiButton color="secondary" size="small" onClick={onClose} disabled={loading}>
          Cancel
        </VuiButton>
        <VuiButton
          color="info"
          size="small"
          onClick={handleLoad}
          disabled={!path.trim() || loading}
        >
          {loading ? <CircularProgress size={14} color="inherit" /> : "Load Project"}
        </VuiButton>
      </DialogActions>
    </Dialog>
  );
};

LoadProjectDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onLoad: PropTypes.func.isRequired,
};

// Confirm Reset Dialog
const ResetConfirmDialog = ({ open, onClose, onConfirm }) => {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          backgroundColor: "#1F2937",
          borderRadius: "12px",
          minWidth: "350px",
        },
      }}
    >
      <DialogTitle sx={{ color: "#fff", fontSize: "16px" }}>Reset Workspace</DialogTitle>
      <DialogContent>
        <VuiTypography variant="caption" color="text">
          Are you sure you want to reset the workspace? This will clear all tasks and cannot be
          undone.
        </VuiTypography>
      </DialogContent>
      <DialogActions sx={{ padding: "16px" }}>
        <VuiButton color="secondary" size="small" onClick={onClose} disabled={loading}>
          Cancel
        </VuiButton>
        <VuiButton color="error" size="small" onClick={handleConfirm} disabled={loading}>
          {loading ? <CircularProgress size={14} color="inherit" /> : "Reset"}
        </VuiButton>
      </DialogActions>
    </Dialog>
  );
};

ResetConfirmDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
};

// Main component
const GlobalControls = () => {
  const {
    createTask,
    loadProject,
    generateTasks,
    validateSystem,
    resetWorkspace,
    isLoading,
    isConnected,
  } = useTaskStore();

  const { refresh } = useTaskEvents();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [loadDialogOpen, setLoadDialogOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [validating, setValidating] = useState(false);

  const handleGenerateTasks = async () => {
    setGenerating(true);
    try {
      await generateTasks();
    } finally {
      setGenerating(false);
    }
  };

  const handleValidateSystem = async () => {
    setValidating(true);
    try {
      await validateSystem();
    } finally {
      setValidating(false);
    }
  };

  return (
    <VuiBox>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
        <VuiTypography variant="button" color="white" fontWeight="bold">
          PROJECT CONTROLS
        </VuiTypography>
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: isConnected ? "#22C55E" : "#EF4444",
            boxShadow: `0 0 8px ${isConnected ? "#22C55E" : "#EF4444"}`,
          }}
          title={isConnected ? "Connected" : "Disconnected"}
        />
      </Stack>

      {/* Control buttons */}
      <Stack spacing={1}>
        <ControlButton
          icon={IoAdd}
          label="Create Task"
          onClick={() => setCreateDialogOpen(true)}
          color="info"
        />
        <ControlButton
          icon={IoFolderOpen}
          label="Load Project"
          onClick={() => setLoadDialogOpen(true)}
          color="info"
        />
        <ControlButton
          icon={IoCog}
          label="Generate All Tasks"
          onClick={handleGenerateTasks}
          loading={generating}
          color="info"
        />
        <ControlButton
          icon={IoCheckmarkCircle}
          label="Validate System"
          onClick={handleValidateSystem}
          loading={validating}
          color="success"
        />
        <ControlButton
          icon={IoRefresh}
          label="Refresh"
          onClick={refresh}
          loading={isLoading}
          color="secondary"
        />
        <ControlButton
          icon={IoTrash}
          label="Reset Workspace"
          onClick={() => setResetDialogOpen(true)}
          color="error"
        />
      </Stack>

      {/* Dialogs */}
      <CreateTaskDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onCreate={createTask}
      />
      <LoadProjectDialog
        open={loadDialogOpen}
        onClose={() => setLoadDialogOpen(false)}
        onLoad={loadProject}
      />
      <ResetConfirmDialog
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        onConfirm={resetWorkspace}
      />
    </VuiBox>
  );
};

export default GlobalControls;
