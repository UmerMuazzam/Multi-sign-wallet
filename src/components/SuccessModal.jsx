import React, { forwardRef } from "react";
import {
  Dialog,
  DialogContent,
  Slide,
  Box,
  Typography,
  Paper,
  Stack,
  Tooltip,
  IconButton,
} from "@mui/material";

// Icons
import CheckIcon from "@mui/icons-material/Check";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import LaunchIcon from "@mui/icons-material/Launch";
import CloseIcon from "@mui/icons-material/Close"; // <--- Import Close Icon

// Slide Transition
const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export const SuccessModal = ({
  open,
  txHash,
  onReset,
  explorerUrl,
  primaryColor = "#013eb7",
}) => {
  const handleCopy = () => {
    if (txHash) {
      navigator.clipboard.writeText(txHash);
    }
  };

  return (
    <Dialog
      open={open}
      TransitionComponent={Transition}
      keepMounted
      onClose={onReset}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "32px",
          p: 2,
          boxShadow: "0px 24px 48px rgba(0, 0, 0, 0.2)",
          position: "relative", // Needed for absolute positioning context
        },
      }}
      BackdropProps={{
        style: {
          backgroundColor: "rgba(0, 0, 0, 0.1)",
          backdropFilter: "blur(8px)",
        },
      }}
    >
      {/* --- Close Icon Button --- */}
      <IconButton
        onClick={onReset}
        sx={{
          position: "absolute",
          right: 20,
          top: 20,
          color: "#9e9e9e",
          zIndex: 10,
          "&:hover": {
            backgroundColor: "rgba(0, 0, 0, 0.04)",
            color: "#333",
          },
        }}
      >
        <CloseIcon />
      </IconButton>

      <DialogContent
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          p: 2,
          mt: 2, // Add some top margin so content doesn't overlap close icon
        }}
      >
        {/* 1. Green Success Icon */}
        <Box
          sx={{
            width: 88,
            height: 88,
            bgcolor: "#34C759",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mb: 3,
            boxShadow: "0 8px 24px rgba(52, 199, 89, 0.3)",
          }}
        >
          <CheckIcon
            sx={{
              fontSize: 48,
              color: "white",
              stroke: "white",
              strokeWidth: 1,
            }}
          />
        </Box>

        {/* 2. Text Content */}
        <Typography variant="h5" fontWeight={700} color="#1a1a1a" mb={1}>
          Transaction Completed!
        </Typography>

        <Typography
          variant="body2"
          color="#666"
          sx={{ maxWidth: 280, mb: 3, lineHeight: 1.6 }}
        >
          Your transaction has been completed successfully. Below is your
          transaction hash.
        </Typography>

        {/* 3. Hash Container */}
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            border: `1px solid ${primaryColor}1A`,
            borderRadius: "16px",
            p: 2,
            mb: 2,
          }}
        >
          <Typography
            variant="body2"
            fontWeight={600}
            sx={{
              color: primaryColor,
              wordBreak: "break-all",
              fontFamily: "monospace",
            }}
          >
            {txHash}
          </Typography>
        </Paper>

        {/* 4. Action Icons (Copy & Link) */}
        <Stack direction="row" spacing={2} mb={1}>
          <Tooltip title="Copy Hash">
            <IconButton
              onClick={handleCopy}
              sx={{
                bgcolor: "#f5f5f5",
                color: "#333",
                width: 44,
                height: 44,
                borderRadius: "12px",
                "&:hover": { bgcolor: "#e0e0e0" },
              }}
            >
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="View in Explorer">
            <IconButton
              component="a"
              href={`${explorerUrl}/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                bgcolor: "#f5f5f5",
                color: "#333",
                width: 44,
                height: 44,
                borderRadius: "12px",
                "&:hover": { bgcolor: "#e0e0e0" },
              }}
            >
              <LaunchIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};
