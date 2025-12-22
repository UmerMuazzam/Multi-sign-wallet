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

// --- Theme Constants ---
const THEME_COLORS = {
  primary: "#013eb7", // The requested background color
  primaryHover: "#002f8a", // Darker shade for hover
  primaryLight: "rgba(1, 62, 183, 0.08)",
  title: "#212529",
  textGray: "#6c757d",
  border: "#e9ecef",
  bgLight: "#f8f9fa",
};

// Helper Component for Counter Controls
const CounterControl = ({ label, value, onMinus, onPlus }) => (
  <Paper
    elevation={0}
    sx={{
      p: "10px 16px",
      borderRadius: "8px",
      border: `1px solid ${THEME_COLORS.border}`,
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.02)",
      bgcolor: "white",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
    }}
  >
    <Typography
      variant="caption"
      sx={{
        display: "block",
        mb: 1,
        color: THEME_COLORS.primary,
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.05em",
        fontSize: "10px",
      }}
    >
      {label}
    </Typography>
    <Stack direction="row" alignItems="center" spacing={2}>
      <IconButton
        onClick={onMinus}
        size="small"
        sx={{
          bgcolor: THEME_COLORS.bgLight,
          color: THEME_COLORS.textGray,
          borderRadius: "10px",
          border: `1px solid ${THEME_COLORS.border}`,
          "&:hover": {
            bgcolor: THEME_COLORS.primary,
            color: "white",
            borderColor: THEME_COLORS.primary,
          },
          transition: "all 0.2s",
        }}
      >
        <RemoveIcon fontSize="small" />
      </IconButton>
      <Typography
        variant="h6"
        sx={{
          fontWeight: 700,
          color: THEME_COLORS.title,
          minWidth: 40,
          textAlign: "center",
        }}
      >
        {value}
      </Typography>
      <IconButton
        onClick={onPlus}
        size="small"
        sx={{
          bgcolor: THEME_COLORS.bgLight,
          color: THEME_COLORS.textGray,
          borderRadius: "10px",
          border: `1px solid ${THEME_COLORS.border}`,
          "&:hover": {
            bgcolor: THEME_COLORS.primary,
            color: "white",
            borderColor: THEME_COLORS.primary,
          },
          transition: "all 0.2s",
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
        bgcolor: "#ffffff",
        p: { xs: 1, sm: 2.4 },
        borderRadius: "12px",
        border: `1px solid ${THEME_COLORS.border}`,
        boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
        animation: "fadeIn 0.5s ease-out",
        "@keyframes fadeIn": {
          from: { opacity: 0, transform: "translateY(10px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      {/* Title */}
      <Stack direction="row" alignItems="center" spacing={1.5} mb={2}>
        <Box
          sx={{
            p: 1,
            borderRadius: "10px",
            bgcolor: THEME_COLORS.primaryLight,
            color: "black",
            display: "flex",
          }}
        >
          <SettingsIcon fontSize="small" />
        </Box>
        <Typography
          fontSize={"16px"}
          fontWeight={600}
          color={THEME_COLORS.title}
        >
          Multisig Configuration
        </Typography>
      </Stack>

      {/* Tabs - Updated to use #013eb7 Background */}
      <Stack
        direction="row"
        spacing={1}
        sx={{
          bgcolor: THEME_COLORS.bgLight,
          p: "3px",
          borderRadius: "8px",
          border: `1px solid ${THEME_COLORS.border}`,
          mb: 2,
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
              borderRadius: "6px",
              textTransform: "none",
              fontWeight: 600,
              fontSize: "14px",
              py: 0.5,
              transition: "all 0.3s ease",
              // Logic for Active Tab Color
              bgcolor:
                activeTab === tab.id ? THEME_COLORS.primary : "transparent",
              color: activeTab === tab.id ? "white" : THEME_COLORS.textGray,
              boxShadow:
                activeTab === tab.id
                  ? "0 4px 12px rgba(1, 62, 183, 0.3)"
                  : "none",
              "&:hover": {
                bgcolor:
                  activeTab === tab.id
                    ? THEME_COLORS.primaryHover
                    : "rgba(0,0,0,0.05)",
                color: activeTab === tab.id ? "white" : THEME_COLORS.primary,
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

          <Grid container spacing={2} mb={2}>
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
            spacing={2}
            sx={{
              maxHeight: 400,
              overflowY: "auto",
              pr: 1,
              mb: 3,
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
                  p: "10px 16px",
                  borderRadius: "8px",
                  border: `1px solid ${THEME_COLORS.border}`,
                  bgcolor: "white",
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: THEME_COLORS.primary,
                    boxShadow: `0 4px 12px ${THEME_COLORS.primaryLight}`,
                  },
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={1}
                >
                  <Typography
                    fontSize="13px"
                    fontWeight={600}
                    color={THEME_COLORS.title}
                  >
                    Participant {i + 1}
                  </Typography>
                  {p.pubKey && (
                    <Chip
                      label="PubKey Ready"
                      icon={
                        <CheckCircleIcon
                          sx={{
                            "&&": { color: "#10b981" },
                            "&.MuiChip-icon": {
                              fontSize: "14px",
                            },
                          }}
                        />
                      }
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: "9px",
                        fontWeight: 600,
                        bgcolor: "#ecfdf5",
                        color: "#065f46",
                        border: "1px solid #d1fae5",
                        "& .MuiChip-icon": { marginLeft: "4px" },
                      }}
                    />
                  )}
                </Stack>
                <Stack direction="row" spacing={1.5}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Enter wallet address (creata1...)"
                    value={p.address}
                    onChange={(e) =>
                      updateParticipant(i, "address", e.target.value)
                    }
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "6px",
                        bgcolor: THEME_COLORS.bgLight,
                        fontSize: "13px",
                        "& fieldset": { borderColor: "transparent" },
                        "&:hover fieldset": { borderColor: "#cbd5e1" },
                        "&.Mui-focused fieldset": {
                          borderColor: THEME_COLORS.primary,
                          borderWidth: 1,
                        },
                        "&.Mui-focused": {
                          bgcolor: "white",
                        },
                      },
                    }}
                  />
                  <Button
                    onClick={() => fetchPubKeyFromChain(i)}
                    disabled={!p.address || loading || !!p.pubKey}
                    disableElevation
                    sx={{
                      borderRadius: "10px",
                      textTransform: "none",
                      whiteSpace: "nowrap",
                      fontWeight: 600,
                      fontSize: "11px",
                      px: 2.5,
                      border: "1px solid",
                      // Keep secondary actions outlined or transparent to avoid visual clutter
                      ...(p.pubKey
                        ? {
                            bgcolor: "transparent",
                            color: "#059669",
                            borderColor: "#a7f3d0",
                            "&:hover": { bgcolor: "#ecfdf5" },
                          }
                        : {
                            bgcolor: "transparent",
                            color: THEME_COLORS.primary,
                            borderColor: "rgba(1, 62, 183, 0.3)",
                            "&:hover": {
                              bgcolor: THEME_COLORS.primaryLight,
                              borderColor: THEME_COLORS.primary,
                            },
                          }),
                      "&.Mui-disabled": {
                        borderColor: "#e2e8f0",
                        color: "#94a3b8",
                      },
                    }}
                  >
                    {p.pubKey ? "Fetched" : "Fetch Key"}
                  </Button>
                </Stack>
              </Paper>
            ))}
          </Stack>

          <Box
            sx={{ mt: 3, pt: 2, borderTop: `1px solid ${THEME_COLORS.border}` }}
          >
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
        <Stack spacing={3}>
          <Box>
            <Typography
              fontSize={"13px"}
              variant="body2"
              color={THEME_COLORS.textGray}
              mb={1}
            >
              Multisig Address
            </Typography>
            <TextField
              fullWidth
              placeholder="creata1..."
              value={multisigAddr}
              onChange={handleExistingMultisig}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "8px",
                  bgcolor: "white",
                  fontSize: "13px",
                  minHeight: "44px", // optional fine-tuning
                  "& fieldset": { borderColor: "#cbd5e1" },
                  "&.Mui-focused fieldset": {
                    borderColor: THEME_COLORS.primary,
                  },
                },
                "& .MuiOutlinedInput-input": {
                  padding: "10px 24px", // 🔥 THIS reduces height
                },
              }}
            />
          </Box>

          {multisigAddr && multisigPubkeyData && (
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                bgcolor: "#ecfdf5",
                border: "1px solid #a7f3d0",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: "16px",
              }}
            >
              <Box>
                <Typography
                  variant="body2"
                  fontSize={"13px"}
                  fontWeight={600}
                  color="#065f46"
                >
                  Success! Found Config
                </Typography>
                <Stack direction="row" spacing={1} mt={0.5}>
                  <Chip
                    label={`${threshold}-of-${totalSigners}`}
                    size="small"
                    sx={{
                      height: 20,
                      bgcolor: "white",
                      color: "#065f46",
                      fontWeight: 700,
                    }}
                  />
                  <Typography
                    variant="caption"
                    color="#047857"
                    fontFamily="monospace"
                    sx={{ display: "flex", alignItems: "center" }}
                  >
                    Bal: {formatBal(multisigBalance) || 0} CTA
                  </Typography>
                </Stack>
              </Box>
              <CheckCircleIcon sx={{ color: "#10b981", fontSize: 28 }} />
            </Paper>
          )}
        </Stack>
      )}

      {/* Generated Address Display */}
      {multisigAddr && activeTab === "generate" && (
        <Paper
          elevation={0}
          sx={{
            mt: 2,
            p: 2.5,
            bgcolor: "rgba(1, 62, 183, 0.04)",
            border: `1px solid rgba(1, 62, 183, 0.1)`,
            borderRadius: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            animation: "fadeIn 0.5s",
          }}
        >
          <Box>
            <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
              <Typography
                variant="caption"
                fontWeight={600}
                fontSize={"11px"}
                color={THEME_COLORS.primary}
                textTransform="uppercase"
                letterSpacing={0.5}
              >
                Generated Address
              </Typography>
              <Chip
                label="Ready"
                size="small"
                sx={{
                  height: 18,
                  fontSize: "0.6rem",
                  bgcolor: THEME_COLORS.primary,
                  color: "white",
                }}
              />
            </Stack>
            <Typography
              variant="body2"
              fontWeight={500}
              color={THEME_COLORS.title}
              fontFamily="monospace"
              sx={{ wordBreak: "break-all", mb: 0.5 }}
            >
              {multisigAddr}
            </Typography>
            <Typography variant="caption" color={THEME_COLORS.textGray}>
              Balance:{" "}
              <Box component="span" color={THEME_COLORS.title} fontWeight={600}>
                {formatBal(multisigBalance) || 0} CTA
              </Box>
            </Typography>
          </Box>
          <IconButton
            onClick={() => navigator.clipboard.writeText(multisigAddr)}
            sx={{
              color: THEME_COLORS.primary,
              bgcolor: "white",
              borderRadius: "10px",
              border: "1px solid",
              borderColor: "transparent",
              boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
              "&:hover": {
                bgcolor: THEME_COLORS.primary,
                color: "white",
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
