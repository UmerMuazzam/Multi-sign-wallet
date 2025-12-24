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
} from "@mui/material";

// MUI Icons
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { formatBal } from "../hooks/useMultisig";

// --- Theme Constants ---
const THEME_COLORS = {
  primary: "#013eb7",
  primaryHover: "#002f8a",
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
  resetState, // <--- 1. Destructure resetState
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
      <Typography
        fontSize={"16px"}
        fontWeight={600}
        color={THEME_COLORS.title}
        mb={1}
      >
        Multisig Configuration
      </Typography>

      {/* Tabs */}

      {/* Tabs */}
      <Stack
        direction="row"
        spacing={0} // 1. Set spacing to 0 so buttons touch
        sx={{
          bgcolor: THEME_COLORS.bgLight,
          height: 40,
          borderRadius: "8px",
          border: `1px solid ${THEME_COLORS.border}`,
          mb: 2,
          overflow: "hidden", // 2. Ensures buttons conform to parent shape
        }}
      >
        {[
          { id: "generate", label: "Generate New" },
          { id: "existing", label: "Use Existing" },
        ].map((tab, index) => (
          <Button
            key={tab.id}
            onClick={() => {
              if (activeTab !== tab.id) {
                resetState();
                setActiveTab(tab.id);
              }
            }}
            fullWidth
            disableElevation
            sx={{
              // 3. Conditional Border Radius:
              // Index 0 (Left): Round Left, Square Right
              // Index 1 (Right): Square Left, Round Right
              borderRadius: index === 0 ? "6px 0 0 6px" : "0 6px 6px 0",

              textTransform: "none",
              fontWeight: 600,
              fontSize: "14px",
              py: 0.5,
              transition: "all 0.3s ease",
              bgcolor:
                activeTab === tab.id ? THEME_COLORS.primary : "transparent",
              color: activeTab === tab.id ? "white" : THEME_COLORS.textGray,
              // boxShadow:
              //   activeTab === tab.id
              //     ? "0 4px 12px rgba(1, 62, 183, 0.3)"
              //     : "none",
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
                  p: "16px 20px",
                  borderRadius: "16px",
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
                  <Typography fontSize="15px" fontWeight={600} color="#1E1E1E">
                    Participant {i + 1}
                  </Typography>

                  {p.pubKey && (
                    <Chip
                      label="PubKey Fetched"
                      icon={<CheckCircleIcon />}
                      size="small"
                      sx={{
                        height: 24,
                        fontSize: "10px",
                        fontWeight: 700,
                        bgcolor: "#ecfdf5",
                        color: "#059669",
                        border: "none",
                        "& .MuiChip-icon": {
                          fontSize: "14px",
                          color: "#10b981",
                          ml: 1,
                        },
                      }}
                    />
                  )}
                </Stack>

                {/* Input Field Area */}

                <TextField
                  fullWidth
                  placeholder="Enter wallet address (e.g. creata1yr0m...)"
                  value={p.address}
                  error={p.address.length > 0 && !p.isValid}
                  helperText={
                    p.address.length > 0 && !p.isValid
                      ? "Invalid Creata address format"
                      : ""
                  }
                  onChange={(e) => {
                    const val = e.target.value.trim();

                    updateParticipant(i, "address", val);

                    // Validate the raw value immediately
                    if (validateAddress(val)) {
                      // Pass 'val' directly as the second argument
                      // This prevents the function from reading stale/empty state inside the timeout
                      setTimeout(() => fetchPubKeyFromChain(i, val), 500);
                    }
                  }}
                  onBlur={() => {
                    // onBlur uses the state (no 2nd arg needed) since state is definitely updated by now
                    if (validateAddress(p.address) && !p.pubKey) {
                      fetchPubKeyFromChain(i);
                    }
                  }}
                  sx={{
                    "& .MuiFormHelperText-root": {
                      marginLeft: 0,
                    },
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "5px",
                      bgcolor: "rgb(241, 243, 249)",
                      fontSize: "14px",
                      fontWeight: 400,
                      paddingRight: "8px",
                      "& fieldset": { border: "none" },
                      "&:hover fieldset": { border: "none" },
                      "&.Mui-error fieldset": {
                        border: "1px solid #d32f2f",
                      },
                    },
                    "& input": {
                      color: "#454C54",
                      padding: "14px 16px",
                      "&::placeholder": {
                        color: "#454C54",
                        opacity: 1,
                      },
                    },
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        {loading && !p.pubKey && p.address.length > 10 ? (
                          <CircularProgress
                            size={18}
                            thickness={5}
                            sx={{
                              color: THEME_COLORS.primary,
                              mr: 1,
                              zIndex: 100,
                            }}
                          />
                        ) : null}
                      </InputAdornment>
                    ),
                  }}
                />
              </Paper>
            ))}
          </Stack>

          <Box
            sx={{ mt: 3, pt: 2, borderTop: `1px solid ${THEME_COLORS.border}` }}
          >
            <Btn
              onClick={createMultisig}
              disabled={
                loading || participants.some((p) => !p.pubKey || !p.isValid)
              }
              color="brand"
            >
              Create Multisig Wallet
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
                  borderRadius: "5px",
                  bgcolor: "rgb(241, 243, 249)",
                  fontSize: "14px",
                  fontWeight: 400,
                  paddingRight: "8px",
                  "& fieldset": { border: "none" },
                  "&:hover fieldset": { border: "none" },
                  "&.Mui-error fieldset": {
                    border: "1px solid #d32f2f",
                  },
                },
                "& input": {
                  color: "#454C54",
                  padding: "14px 16px",
                  "&::placeholder": {
                    color: "#454C54",
                    opacity: 1,
                  },
                },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end"> 
                    {loading && !isBroadcasting &&  multisigAddr.length > 10 ? (
                      <CircularProgress
                        size={18}
                        thickness={5}
                        sx={{
                          color: THEME_COLORS.primary,
                          mr: 1,
                          zIndex: 100,
                        }}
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
                    Balance: {formatBal(multisigBalance) || 0} CTA
                  </Typography>
                </Stack>
              </Box>
              <CheckCircleIcon sx={{ color: "#10b981", fontSize: 28 }} />
            </Paper>
          ) : null}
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
