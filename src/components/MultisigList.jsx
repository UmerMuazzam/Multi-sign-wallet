import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Chip,
  IconButton,
  Button,
  Avatar,
  Stack,
  Divider
} from "@mui/material";

import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import AddIcon from "@mui/icons-material/Add";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";

const THEME_COLORS = {
  primary: "#013eb7",
};

export default function MultisigList({ walletAddress }) {
  const [multisigs, setMultisigs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (walletAddress) {
      const GLOBAL_KEY = "creata_multisig_storage_db";
      try {
        const db = JSON.parse(localStorage.getItem(GLOBAL_KEY) || "{}");
        const list = db[walletAddress] || [];
        setMultisigs(list);
      } catch (e) {
        console.error("Error loading multisigs", e);
      }
    }
  }, [walletAddress]);

  if (!walletAddress) return null;

  return (
    <Box sx={{ maxWidth: "900px", mx: "auto", width: "100%", pt: 2 }}>
      
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
            <Typography variant="h5" fontWeight={700} color="#1e293b">
                My Multisig Wallets
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
                Associated with {walletAddress.slice(0, 10)}...{walletAddress.slice(-4)}
            </Typography>
        </Box>
        <Button 
            variant="contained" 
            startIcon={<AddIcon />}
            onClick={() => navigate('/')}
            sx={{ bgcolor: THEME_COLORS.primary, borderRadius: "10px", textTransform: "none" }}
        >
            Create New
        </Button>
      </Stack>

      {/* Empty State */}
      {multisigs.length === 0 && (
        <Paper 
            elevation={0} 
            sx={{ 
                p: 6, 
                textAlign: "center", 
                borderRadius: "16px", 
                bgcolor: "#f8fafc", 
                border: "1px dashed #cbd5e1" 
            }}
        >
            <AccountBalanceWalletIcon sx={{ fontSize: 48, color: "#cbd5e1", mb: 2 }} />
            <Typography variant="h6" color="text.secondary">No multisigs found</Typography>
            <Typography variant="body2" color="text.secondary">
                You haven't created or imported any multisig wallets with this account yet.
            </Typography>
        </Paper>
      )}

      {/* List Grid */}
      <Grid container spacing={2}>
        {multisigs.map((ms, index) => (
          <Grid item xs={12} key={index}>
            <Paper
              elevation={0}
              onClick={() => navigate(`/multisig/${ms.multisig_address}`)}
              sx={{
                p: 3,
                borderRadius: "16px",
                border: "1px solid #e2e8f0",
                cursor: "pointer",
                transition: "all 0.2s",
                "&:hover": {
                  borderColor: THEME_COLORS.primary,
                  boxShadow: "0 4px 12px rgba(1, 62, 183, 0.08)",
                  transform: "translateY(-2px)"
                }
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                
                {/* Left: Icon & Info */}
                <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar 
                        sx={{ 
                            bgcolor: index % 2 === 0 ? "#e0f2fe" : "#f0fdf4", 
                            color: index % 2 === 0 ? "#0284c7" : "#16a34a",
                            fontWeight: "bold"
                        }}
                    >
                        {index + 1}
                    </Avatar>
                    <Box>
                        <Typography variant="subtitle1" fontWeight={600} fontFamily="monospace">
                            {ms.multisig_address}
                        </Typography>
                        <Stack direction="row" spacing={1} mt={0.5}>
                            <Chip 
                                label={`${ms.threshold} of ${ms.totalSigner}`} 
                                size="small" 
                                sx={{ height: 20, fontSize: "0.7rem", fontWeight: 600 }} 
                            />
                            <Typography variant="caption" color="text.secondary">
                                Created: {new Date(ms.createdAt).toLocaleDateString()}
                            </Typography>
                        </Stack>
                    </Box>
                </Stack>

                {/* Right: Arrow */}
                <ArrowForwardIosIcon sx={{ fontSize: 16, color: "#cbd5e1" }} />

              </Stack>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}