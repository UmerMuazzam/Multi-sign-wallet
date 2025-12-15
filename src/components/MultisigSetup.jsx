import {
  Box,
  Typography,
  Stack,
  Button,
  IconButton,
  TextField,
  Paper,
  Chip,
  Grid,
} from "@mui/material";

// MUI Icons
import SettingsIcon from "@mui/icons-material/Settings";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { formatBal } from "./useMultisig";

// Helper Component for Counter Controls (Participants/Threshold)
const CounterControl = ({ label, value, onMinus, onPlus }) => (
  <Paper
    elevation={0}
    sx={{
      p: 2,
      borderRadius: 3,
      border: "1px solid #e2e8f0", // slate-200
      boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
      bgcolor: "white",
    }}
  >
    <Typography
      variant="caption"
      sx={{
        display: "block",
        mb: 1,
        color: "#007FC1",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.05em",
      }}
    >
      {label}
    </Typography>
    <Stack direction="row" alignItems="center" spacing={1.5}>
      <IconButton
        onClick={onMinus}
        size="small"
        sx={{
          bgcolor: "#f1f5f9", // slate-100
          color: "#475569", // slate-600
          borderRadius: 2,
          "&:hover": {
            bgcolor: "#007FC1",
            color: "white",
          },
          transition: "colors 0.2s",
        }}
      >
        <RemoveIcon fontSize="small" />
      </IconButton>
      <Typography
        variant="h6"
        sx={{
          fontWeight: 700,
          color: "#0f172a", // slate-900
          width: 32,
          textAlign: "center",
        }}
      >
        {value}
      </Typography>
      <IconButton
        onClick={onPlus}
        size="small"
        sx={{
          bgcolor: "#f1f5f9", // slate-100
          color: "#475569", // slate-600
          borderRadius: 2,
          "&:hover": {
            bgcolor: "#007FC1",
            color: "white",
          },
          transition: "colors 0.2s",
        }}
      >
        <AddIcon fontSize="small" />
      </IconButton>
    </Stack>
  </Paper>
);

export const MultisigSetup = ({
  activeTab,
  setActiveTab,
  totalSigners,
  setTotalSigners,
  threshold,
  setThreshold,
  participants,
  updateParticipant,
  fetchPubKeyFromChain,
  createMultisig,
  handleExistingMultisig,
  loading,
  multisigAddr,
  multisigBalance,
  multisigPubkeyData,
  Btn,
}) => {
  return (
    <Box
      sx={{
        bgcolor: "#f8fafc", // slate-50
        p: 3,
        borderRadius: 4, // rounded-2xl
        border: "1px solid #e2e8f0", // slate-200
        animation: "fadeIn 0.5s ease-out",
        "@keyframes fadeIn": {
          from: { opacity: 0, transform: "translateY(10px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      {/* Title */}
      <Stack direction="row" alignItems="center" spacing={1} mb={3}>
        <SettingsIcon sx={{ color: "#007FC1", fontSize: 20 }} />
        <Typography variant="h6" fontWeight={600} color="#0f172a">
          Multisig Configuration
        </Typography>
      </Stack>

      {/* Tabs */}
      <Stack
        direction="row"
        spacing={1}
        sx={{
          bgcolor: "white",
          p: 0.5,
          borderRadius: 3,
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
          mb: 3,
        }}
      >
        {[
          { id: "generate", label: "Generate New" },
          { id: "existing", label: "Use Existing" },
        ].map((tab) => (
          <Button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            fullWidth
            disableElevation
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 500,
              py: 1,
              transition: "all 0.3s",
              bgcolor: activeTab === tab.id ? "#007FC1" : "transparent",
              color: activeTab === tab.id ? "white" : "#64748b",
              boxShadow:
                activeTab === tab.id
                  ? "0 4px 6px -1px rgba(59, 130, 246, 0.2)"
                  : "none",
              "&:hover": {
                bgcolor: activeTab === tab.id ? "#006096" : "#f8fafc",
                color: activeTab === tab.id ? "white" : "#334155",
              },
            }}
          >
            {tab.label}
          </Button>
        ))}
      </Stack>

      {activeTab === "generate" && (
        <>
          {/* Counters Grid */}
          <Grid container spacing={2} mb={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <CounterControl
                label="Total Participants (N)"
                value={totalSigners}
                onMinus={() => setTotalSigners(Math.max(2, totalSigners - 1))}
                onPlus={() => setTotalSigners(Math.min(10, totalSigners + 1))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <CounterControl
                label="Threshold (K)"
                value={threshold}
                onMinus={() => setThreshold(Math.max(1, threshold - 1))}
                onPlus={() =>
                  setThreshold(Math.min(totalSigners, threshold + 1))
                }
              />
            </Grid>
          </Grid>

          {/* Participants List */}
          <Stack
            spacing={1.5}
            sx={{
              maxHeight: 400,
              overflowY: "auto",
              pr: 1,
              mb: 3,
              // Custom Scrollbar
              "&::-webkit-scrollbar": { width: "6px" },
              "&::-webkit-scrollbar-track": { background: "transparent" },
              "&::-webkit-scrollbar-thumb": {
                background: "#cbd5e1",
                borderRadius: "3px",
              },
            }}
          >
            {participants.map((p, i) => (
              <Paper
                key={i}
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 3,
                  border: "1px solid #e2e8f0",
                  bgcolor: "white",
                  transition: "border-color 0.2s",
                  "&:hover": {
                    borderColor: "#00B8EC",
                  },
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={1}
                >
                  <Typography variant="body2" fontWeight={500} color="#334155">
                    Participant {i + 1}
                  </Typography>
                  {p.pubKey && (
                    <Chip
                      label="✓ PubKey Ready"
                      size="small"
                      sx={{
                        height: 22,
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        bgcolor: "#ecfdf5", // emerald-50
                        color: "#059669", // emerald-600
                        border: "1px solid #d1fae5",
                      }}
                    />
                  )}
                </Stack>
                <Stack direction="row" spacing={1}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="creata1..."
                    value={p.address}
                    onChange={(e) =>
                      updateParticipant(i, "address", e.target.value)
                    }
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        bgcolor: "white",
                        fontFamily: "monospace",
                        fontSize: "0.875rem",
                        "& fieldset": { borderColor: "#cbd5e1" },
                        "&:hover fieldset": { borderColor: "#94a3b8" },
                        "&.Mui-focused fieldset": {
                          borderColor: "#007FC1",
                          borderWidth: 2,
                        },
                      },
                    }}
                  />
                  <Button
                    onClick={() => fetchPubKeyFromChain(i)}
                    disabled={!p.address || loading || !!p.pubKey}
                    variant="outlined"
                    sx={{
                      borderRadius: 2,
                      textTransform: "none",
                      whiteSpace: "nowrap",
                      fontWeight: 700,
                      fontSize: "0.75rem",
                      px: 2,
                      ...(p.pubKey
                        ? {
                            // Fetched State (Green)
                            bgcolor: "#ecfdf5",
                            color: "#059669",
                            borderColor: "#a7f3d0",
                            "&:hover": {
                              bgcolor: "#d1fae5",
                              borderColor: "#6ee7b7",
                            },
                          }
                        : {
                            // Default State (Brand)
                            bgcolor: "rgba(0, 127, 193, 0.05)",
                            color: "#007FC1",
                            borderColor: "rgba(0, 127, 193, 0.2)",
                            "&:hover": {
                              bgcolor: "#007FC1",
                              color: "white",
                              borderColor: "#007FC1",
                            },
                          }),
                      "&.Mui-disabled": {
                        opacity: 0.6,
                      },
                    }}
                  >
                    {p.pubKey ? "Fetched" : "Fetch Key"}
                  </Button>
                </Stack>
              </Paper>
            ))}
          </Stack>

          <Box sx={{ mt: 3, pt: 2, borderTop: "1px solid #e2e8f0" }}>
            <Btn
              onClick={createMultisig}
              disabled={loading || participants.some((p) => !p.pubKey)}
              color="brand"
            >
              Create {threshold}-of-{totalSigners} Multisig
            </Btn>
          </Box>
        </>
      )}

      {activeTab === "existing" && (
        <Stack spacing={2}>
          <TextField
            fullWidth
            placeholder="Enter existing multisig address (creata1...)"
            value={multisigAddr}
            onChange={handleExistingMultisig}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                bgcolor: "white",
                py: 0.5,
                "& fieldset": { borderColor: "#cbd5e1" },
                "&.Mui-focused fieldset": {
                  borderColor: "#007FC1",
                  borderWidth: 2,
                },
              },
            }}
          />
          {multisigAddr && multisigPubkeyData && (
            <Paper
              elevation={0}
              sx={{
                p: 2,
                bgcolor: "#ecfdf5", // emerald-50
                border: "1px solid #a7f3d0", // emerald-200
                borderRadius: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Box>
                <Typography variant="body2" fontWeight={700} color="#065f46">
                  ✓ Found {threshold}-of-{totalSigners} Multisig
                </Typography>
                <Typography
                  variant="caption"
                  color="#64748b"
                  fontFamily="monospace"
                  sx={{ mt: 0.5, display: "block" }}
                >
                  Balance:{" "}
                  <Box component="span" fontWeight={600} color="#0f172a">
                    {formatBal(multisigBalance) || 0} CTA
                  </Box>
                </Typography>
              </Box>
              <CheckCircleIcon sx={{ color: "#10b981", fontSize: 24 }} />
            </Paper>
          )}
        </Stack>
      )}

      {/* Generated Address Display */}
      {multisigAddr && activeTab === "generate" && (
        <Paper
          elevation={0}
          sx={{
            mt: 3,
            p: 2,
            bgcolor: "#eff6ff", // blue-50
            border: "1px solid #dbeafe", // blue-100
            borderRadius: 3,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            animation: "fadeIn 0.5s",
            boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
          }}
        >
          <Box>
            <Typography
              variant="caption"
              fontWeight={700}
              color="#007FC1"
              textTransform="uppercase"
              letterSpacing={0.5}
            >
              Generated Multisig Address
            </Typography>
            <Typography
              variant="body2"
              fontWeight={600}
              color="#1e293b"
              fontFamily="monospace"
              sx={{ wordBreak: "break-all", my: 0.5 }}
            >
              {multisigAddr}
            </Typography>
            <Typography variant="caption" color="#64748b">
              Balance:{" "}
              <Box component="span" color="#0f172a" fontWeight={500}>
                {formatBal(multisigBalance) || 0} CTA
              </Box>
            </Typography>
          </Box>
          <IconButton
            onClick={() => navigator.clipboard.writeText(multisigAddr)}
            sx={{
              color: "#007FC1",
              bgcolor: "transparent",
              borderRadius: 2,
              border: "1px solid transparent",
              "&:hover": {
                bgcolor: "white",
                borderColor: "#bfdbfe",
              },
              transition: "all 0.2s",
            }}
          >
            <ContentCopyIcon fontSize="small" />
          </IconButton>
        </Paper>
      )}
    </Box>
  );
};
