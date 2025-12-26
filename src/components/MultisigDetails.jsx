import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Stack,
  Chip,
  IconButton,
  Button,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import MoreVertIcon from "@mui/icons-material/MoreVert";

// Import the hook to use fetchBalance
import { useMultisig, formatBal } from "../hooks/useMultisig";

export default function MultisigDetails({ walletAddress }) {
  const { address } = useParams();

  // Initialize hook (we pass walletAddress, though not strictly needed for just fetching balance)
  const { fetchBalance } = useMultisig(walletAddress);

  const [data, setData] = useState(null);
  const [balance, setBalance] = useState("0");
  const [activeTab, setActiveTab] = useState(2);

  // --- 1. Find Data in Local Storage ---
  useEffect(() => {
    if (!address) return;

    const GLOBAL_KEY = "creata_multisig_storage_db";
    const db = JSON.parse(localStorage.getItem(GLOBAL_KEY) || "{}");

    let found = null;

    // A. Try finding in the connected wallet's list first
    if (walletAddress && db[walletAddress]) {
      found = db[walletAddress].find((acc) => acc.multisig_address === address);
    }

    // B. Fallback: Search ALL lists in the DB (in case walletAddress isn't loaded yet)
    if (!found) {
      Object.values(db).forEach((list) => {
        const match = list.find((acc) => acc.multisig_address === address);
        if (match) found = match;
      });
    }

    if (found) {
      setData(found);
    }
  }, [walletAddress, address]);

  // --- 2. Fetch Balance using Hook ---
  useEffect(() => {
    if (!address || !fetchBalance) return;

    const loadBal = async () => {
      const bals = await fetchBalance(address);
      // Find 'ucta' or default to 0
      const ucta = bals.find((b) => b.denom === "ucta");
      setBalance(ucta ? ucta.amount : "0");
    };

    loadBal();
  }, [address, fetchBalance]);

  // Loading State
  if (!data) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box sx={{ maxWidth: "1000px", mx: "auto", width: "100%" }}>
      {/* Header */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        mb={3}
      >
        <Box>
          <Stack direction="row" alignItems="center" spacing={2} mb={1}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                bgcolor: "#1e293b",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: "bold",
              }}
            >
              {address.substring(6, 8).toUpperCase()}
            </Box>

            <Typography variant="h5" fontWeight={700} color="#1e293b">
              Multisig Wallet
            </Typography>

            <Chip
              label={`Threshold ${data.threshold}/${data.totalSigner}`}
              size="small"
              sx={{ bgcolor: "#e2e8f0", fontWeight: 600, color: "#475569" }}
            />
          </Stack>

          <Typography variant="body2" color="text.secondary" sx={{ ml: 7 }}>
            Created on {new Date(data.createdAt).toLocaleDateString()}
          </Typography>
        </Box>

        <IconButton>
          <MoreVertIcon />
        </IconButton>
      </Stack>

      {/* Address Bar */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{ ml: 7, mb: 4 }}
      >
        <Chip
          label={address}
          sx={{
            bgcolor: "#f1f5f9",
            fontFamily: "monospace",
            height: 32,
            "& .MuiChip-label": { px: 2 },
          }}
          onDelete={() => navigator.clipboard.writeText(address)}
          deleteIcon={
            <ContentCopyIcon style={{ fontSize: 16, color: "#94a3b8" }} />
          }
        />
      </Stack>

      {/* Info Cards */}
      <Stack direction="row" spacing={3} sx={{ ml: 0, mb: 4 }}>
        {/* Balance Card using Hook formatter */}
        <Paper
          elevation={0}
          sx={{ p: 3, flex: 1, borderRadius: "16px", bgcolor: "#f8fafc" }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            mb={1}
          >
            Available Balance
          </Typography>
          <Typography variant="h5" fontWeight={700}>
            {formatBal([{ amount: balance }])} CTA
          </Typography>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            p: 3,
            flex: 1,
            borderRadius: "16px",
            bgcolor: "#f8fafc",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
              mb={1}
            >
              Awaiting Your Signature
            </Typography>
            <Typography variant="h5" fontWeight={700}>
              0 / 0
            </Typography>
          </Box>
          <Button
            variant="contained"
            sx={{
              bgcolor: "#0ea5e9",
              textTransform: "none",
              borderRadius: "8px",
              fontWeight: 600,
            }}
          >
            New Transaction
          </Button>
        </Paper>
      </Stack>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab
            label="Transactions"
            sx={{ textTransform: "none", fontWeight: 600 }}
          />
          <Tab label="Tokens" sx={{ textTransform: "none", fontWeight: 600 }} />
          <Tab
            label={`Members (${data.totalSigner})`}
            sx={{ textTransform: "none", fontWeight: 600 }}
          />
        </Tabs>
      </Box>

      {/* Members Table */}
      {activeTab === 2 && (
        <Box>
          <Typography variant="h6" fontWeight={600} mb={1}>
            Signers {data.totalSigner}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            mb={3}
            display="block"
          >
            Signers can Create Tx / Delete Tx / Execute Tx / Sign Tx
          </Typography>

          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ borderRadius: "12px", border: "1px solid #f1f5f9" }}
          >
            <Table>
              <TableHead sx={{ bgcolor: "#f8fafc" }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, color: "#64748b" }}>
                    Signer No.
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#64748b" }}>
                    Nickname
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#64748b" }}>
                    Address
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Array.isArray(data.participants) ? (
                  data.participants.map((pAddr, index) => (
                    <TableRow key={index}>
                      <TableCell>Signer #{index + 1}</TableCell>
                      <TableCell>Member {index + 1}</TableCell>
                      <TableCell
                        sx={{ fontFamily: "monospace", color: "#475569" }}
                      >
                        {pAddr}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} align="center">
                      <Typography variant="body2" color="text.secondary" py={2}>
                        Participants imported from chain (Addresses not stored
                        locally)
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
    </Box>
  );
}
