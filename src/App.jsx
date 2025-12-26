import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import {
  Box,
  GlobalStyles,
  IconButton,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";

// Components
import Sidebar, { SIDEBAR_WIDTH, THEME_COLORS } from "./components/Sidebar";
import ConnectWalletView from "./components/ConnectWalletView";
import CreataMultiSignTx from "./components/CreataMultiSignTx";
import SignTheTxDoc from "./components/SignTheTxDoc";
import MultisigList from "./components/MultisigList"; // NEW
import MultisigDetails from "./components/MultisigDetails";
import { useSigner } from "./hooks/useSigner";

function App() {
  const hookData = useSigner();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);

  // Address Helper
  const getAddress = (data) => data.address || data.walletAddress || "";
  const currentAddr = getAddress(hookData);
  const isConnected = !!currentAddr;

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <Router>
      <GlobalStyles
        styles={{
          body: {
            margin: 0,
            padding: 0,
            backgroundColor: "#f8fafc",
            fontFamily: "sans-serif",
          },
          "::-webkit-scrollbar": { width: "8px" },
          "::-webkit-scrollbar-thumb": {
            background: "#cbd5e1",
            borderRadius: "4px",
          },
        }}
      />

      <Box sx={{ display: "flex", minHeight: "100vh" }}>
        <Box
          sx={{
            position: "fixed",
            top: "-50%",
            left: "-50%",
            right: "-50%",
            bottom: "-50%",
            background: THEME_COLORS.bgGradient,
            filter: "blur(200px)",
            zIndex: -1,
            pointerEvents: "none",
          }}
        />

        <Sidebar
          hookData={hookData}
          mobileOpen={mobileOpen}
          handleDrawerToggle={handleDrawerToggle}
        />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2, md: 4 },
            width: { md: `calc(100% - ${SIDEBAR_WIDTH}px)` },
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box sx={{ display: { md: "none" }, mb: 2 }}>
            <IconButton onClick={handleDrawerToggle} sx={{ bgcolor: "white" }}>
              <MenuIcon color="primary" />
            </IconButton>
          </Box>

          {isConnected ? (
            <Routes>
              {/* Home: Create New */}
              <Route
                path="/"
                element={<CreataMultiSignTx walletAddress={currentAddr} />}
              />

              {/* Sign Document */}
              <Route
                path="/sign-tx-doc"
                element={<SignTheTxDoc {...hookData} />}
              />

              {/* NEW: List of Multisigs for the connected wallet */}
              <Route
                path="/my-wallets"
                element={<MultisigList walletAddress={currentAddr} />}
              />

              {/* Detail View for a specific multisig */}
              <Route
                path="/multisig/:address"
                element={<MultisigDetails walletAddress={currentAddr} />}
              />
            </Routes>
          ) : (
            <ConnectWalletView
              connectWallet={hookData.connectWallet}
              loading={hookData.loading}
            />
          )}
        </Box>
      </Box>
    </Router>
  );
}

export default App;
