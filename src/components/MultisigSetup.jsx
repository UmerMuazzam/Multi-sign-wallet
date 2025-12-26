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
  InputAdornment,
  CircularProgress,
  Link, // Added for the text-button style
} from "@mui/material";

// MUI Icons
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward"; // For the switch link

import { formatBal } from "../hooks/useMultisig";

// --- Theme Constants (Unchanged) ---
const THEME_COLORS = {
  primary: "#013eb7",
  primaryHover: "#002f8a",
  primaryLight: "rgba(1, 62, 183, 0.08)",
  title: "#212529",
  textGray: "#6c757d",
  border: "#e9ecef",
  bgLight: "#f8f9fa",
};

// Helper Component for Counter Controls (Unchanged design)
const CounterControl = ({ label, value, onMinus, onPlus }) => (
  <Paper
    elevation={0}
    sx={{
      p: "10px 16px",
      borderRadius: "16px",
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
        fontWeight: 600,
        letterSpacing: "0.05em",
        fontSize: "11px",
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
          padding: "2px",
          borderRadius: "8px",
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
          padding: "2px",
          borderRadius: "8px",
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
  isBroadcasting,
  multisigAddr,
  multisigBalance,
  multisigPubkeyData,
  validateAddress,
  resetState,
  Btn,
}) => {
  
  // Handler to switch modes cleanly
  const toggleMode = () => {
    resetState();
    setActiveTab(activeTab === "generate" ? "existing" : "generate");
  };

  return (
    <Box
      sx={{
        bgcolor: "#ffffff",
        p: { xs: 2, sm: 3 }, // Slightly increased padding for cleaner look
        borderRadius: "12px",
        border: `1px solid ${THEME_COLORS.border}`,
        boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
        animation: "fadeIn 0.5s ease-out",
        position: "relative",
      }}
    >
      {/* --- KEPLR FLOW HEADER --- */}
      {/* Instead of tabs, we have a Title + Link to switch modes */}
      <Stack 
        direction="row" 
        justifyContent="space-between" 
        alignItems="flex-start" 
        mb={3}
      >
        <Box>
            <Typography
                fontSize={"18px"}
                fontWeight={700}
                color={THEME_COLORS.title}
                lineHeight={1.2}
            >
                {activeTab === "generate" ? "Configure New Multisig" : "Import Existing Multisig"}
            </Typography>
            <Typography variant="caption" color={THEME_COLORS.textGray} mt={0.5} display="block">
                {activeTab === "generate" 
                 ? "Define participants and threshold." 
                 : "Enter an existing multisig address."}
            </Typography>
        </Box>

        {/* The "Switch" Link (Keplr Style) */}
        <Button
            onClick={toggleMode}
            endIcon={<ArrowForwardIcon sx={{ fontSize: "14px !important" }} />}
            sx={{
                textTransform: "none",
                fontSize: "13px",
                fontWeight: 600,
                color: THEME_COLORS.primary,
                p: "4px 8px",
                borderRadius: "8px",
                "&:hover": {
                    bgcolor: THEME_COLORS.primaryLight,
                }
            }}
        >
            {activeTab === "generate" ? "Use existing address" : "Create new"}
        </Button>
      </Stack>

      {/* --- GENERATE VIEW --- */}
      {activeTab === "generate" && (
        <>
          {/* Participants List - Moved Up for priority */}
          <Typography 
            variant="caption" 
            fontWeight={600} 
            color={THEME_COLORS.textGray} 
            sx={{ mb: 1, display: 'block', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.5px' }}
          >
            Signers
          </Typography>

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
                  p: "12px 16px",
                  borderRadius: "12px",
                  border: "1px solid #E2E8F0",
                  bgcolor: "white",
                  boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.02)",
                  transition: "all 0.2s",
                }}
              >
                {/* Header Row */}
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={1}
                >
                  <Typography fontSize="13px" fontWeight={600} color="#1E1E1E">
                    Participant {i + 1}
                  </Typography>

                  {p.pubKey && (
                    <Chip
                      label="Verified"
                      icon={<CheckCircleIcon />}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: "9px",
                        fontWeight: 700,
                        bgcolor: "#ecfdf5",
                        color: "#059669",
                        border: "none",
                        "& .MuiChip-icon": {
                          fontSize: "12px",
                          color: "#10b981",
                          ml: 0.5,
                        },
                      }}
                    />
                  )}
                </Stack>

                <TextField
                  fullWidth
                  placeholder="Enter wallet address (e.g. creata1yr0m...)"
                  value={p.address}
                  error={p.address.length > 0 && !p.isValid}
                  size="small" // Keplr uses compact inputs
                  onChange={(e) => {
                    const val = e.target.value.trim();
                    updateParticipant(i, "address", val);
                    if (validateAddress(val)) {
                      setTimeout(() => fetchPubKeyFromChain(i, val), 500);
                    }
                  }}
                  onBlur={() => {
                    if (validateAddress(p.address) && !p.pubKey) {
                      fetchPubKeyFromChain(i);
                    }
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "8px",
                      bgcolor: "rgb(248, 249, 250)",
                      fontSize: "13px",
                      "& fieldset": { border: "1px solid #E2E8F0" }, // Lighter border
                      "&:hover fieldset": { borderColor: "#cbd5e1" },
                      "&.Mui-focused fieldset": { borderColor: THEME_COLORS.primary },
                      "&.Mui-error fieldset": { borderColor: "#d32f2f" },
                    },
                    "& input": {
                        padding: "10px 12px", 
                    }
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        {loading && !p.pubKey && p.address.length > 10 ? (
                          <CircularProgress size={16} thickness={5} sx={{ color: THEME_COLORS.primary }} />
                        ) : null}
                      </InputAdornment>
                    ),
                  }}
                />
              </Paper>
            ))}
          </Stack>

          {/* Settings Grid - Placed below participants for flow logic */}
           <Typography 
            variant="caption" 
            fontWeight={600} 
            color={THEME_COLORS.textGray} 
            sx={{ mb: 1, display: 'block', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.5px' }}
          >
            Rules
          </Typography>
          
          <Grid container spacing={2} mb={3}>
            <Grid item xs={12} sm={6}>
              <CounterControl
                label="Number of Signers"
                value={totalSigners}
                onMinus={() => setTotalSigners(Math.max(2, totalSigners - 1))}
                onPlus={() => setTotalSigners(Math.min(10, totalSigners + 1))}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <CounterControl
                label="Required Signatures"
                value={threshold}
                onMinus={() => setThreshold(Math.max(1, threshold - 1))}
                onPlus={() =>
                  setThreshold(Math.min(totalSigners, threshold + 1))
                }
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 2 }}>
            <Btn
              onClick={createMultisig}
              disabled={loading || participants.some((p) => !p.pubKey || !p.isValid)}
              color="brand"
            >
              Create Multisig
            </Btn>
          </Box>
        </>
      )}

      {/* --- EXISTING VIEW --- */}
      {activeTab === "existing" && (
        <Stack spacing={3}>
          <Box>
            <Typography
              fontSize={"13px"}
              fontWeight={600}
              color={THEME_COLORS.textGray}
              mb={1}
            >
              Multisig Address
            </Typography>

            <TextField
              fullWidth
              placeholder="creata1yr0m..."
              value={multisigAddr}
              error={multisigAddr.length > 0 && !validateAddress(multisigAddr)}
              helperText={
                multisigAddr.length > 0 && !validateAddress(multisigAddr)
                  ? "Invalid address format"
                  : ""
              }
              onChange={handleExistingMultisig}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "8px",
                  bgcolor: "rgb(248, 249, 250)",
                  fontSize: "14px",
                  "& fieldset": { border: "1px solid #E2E8F0" },
                  "&.Mui-focused fieldset": { borderColor: THEME_COLORS.primary },
                  "&.Mui-error fieldset": { borderColor: "#d32f2f" },
                },
                "& input": {
                  padding: "14px 16px",
                },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end"> 
                    {loading && !isBroadcasting &&  multisigAddr.length > 10 ? (
                      <CircularProgress
                        size={18}
                        thickness={5}
                        sx={{ color: THEME_COLORS.primary }}
                      />
                    ) : null}
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          {multisigAddr &&
          multisigPubkeyData &&
          multisigPubkeyData.value.pubkeys.length ? (
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                bgcolor: "#ecfdf5",
                border: "1px solid #a7f3d0",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Box>
                <Typography
                  variant="body2"
                  fontSize={"13px"}
                  fontWeight={600}
                  color="#065f46"
                >
                  Account Found
                </Typography>
                <Stack direction="row" spacing={1} mt={0.5} alignItems="center">
                  <Chip
                    label={`${threshold} / ${totalSigners}`}
                    size="small"
                    sx={{
                      height: 20,
                      bgcolor: "white",
                      color: "#065f46",
                      fontWeight: 700,
                      fontSize: "10px",
                      border: "1px solid #d1fae5"
                    }}
                  />
                  <Typography
                    variant="caption"
                    color="#047857"
                    fontFamily="monospace"
                  >
                    {formatBal(multisigBalance) || 0} CTA
                  </Typography>
                </Stack>
              </Box>
              <CheckCircleIcon sx={{ color: "#10b981", fontSize: 28 }} />
            </Paper>
          ) : null}
        </Stack>
      )}

      {/* Generated Address Display (Success State) */}
      {multisigAddr && activeTab === "generate" && (
        <Paper
          elevation={0}
          sx={{
            mt: 3,
            p: 2.5,
            bgcolor: "rgba(1, 62, 183, 0.04)",
            border: `1px solid rgba(1, 62, 183, 0.1)`,
            borderRadius: "12px",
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
                fontWeight={700}
                fontSize={"11px"}
                color={THEME_COLORS.primary}
                textTransform="uppercase"
                letterSpacing={0.5}
              >
                Generated Address
              </Typography>
              <Chip
                label="Active"
                size="small"
                sx={{
                  height: 18,
                  fontSize: "0.6rem",
                  bgcolor: THEME_COLORS.primary,
                  color: "white",
                  fontWeight: 700,
                }}
              />
            </Stack>
            <Typography
              variant="body2"
              fontWeight={600}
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