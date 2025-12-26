import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import {
  Box,
  GlobalStyles,
  IconButton,
  useTheme,
  useMediaQuery,
} from "@mui/material";

// Icons
import MenuIcon from "@mui/icons-material/Menu";

// Import Components
import Sidebar, { SIDEBAR_WIDTH, THEME_COLORS } from "./components/Sidebar";
import ConnectWalletView from "./components/ConnectWalletView"; // Imported now
import CreataMultiSignTx from "./components/CreataMultiSignTx";
import SignTheTxDoc from "./components/SignTheTxDoc";
import { useSigner } from "./hooks/useSigner";

function App() {
  const hookData = useSigner();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);

  // Normalize Address Check (handles both naming conventions)
  const isConnected = !!(hookData.address || hookData.walletAddress);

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
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          },
          "::-webkit-scrollbar": { width: "8px" },
          "::-webkit-scrollbar-track": { background: "transparent" },
          "::-webkit-scrollbar-thumb": {
            background: "#cbd5e1",
            borderRadius: "4px",
          },
          "::-webkit-scrollbar-thumb:hover": { background: "#94a3b8" },
        }}
      />

      <Box sx={{ display: "flex", minHeight: "100vh" }}>
        {/* Background Layer */}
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

        {/* Sidebar Navigation */}
        <Sidebar
          hookData={hookData}
          mobileOpen={mobileOpen}
          handleDrawerToggle={handleDrawerToggle}
        />

        {/* Main Content Area */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2, md: 4 }, // Responsive padding
            width: { md: `calc(100% - ${SIDEBAR_WIDTH}px)` },
            position: "relative",
            zIndex: 10,
            display: "flex", // Flex column to allow Connect View to center
            flexDirection: "column",
          }}
        >
          {/* Mobile Header Menu Button */}
          <Box sx={{ display: { md: "none" }, mb: 2 }}>
            <IconButton
              onClick={handleDrawerToggle}
              sx={{ bgcolor: "white", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}
            >
              <MenuIcon color="primary" />
            </IconButton>
          </Box>

          {/* --- ROUTING GUARD --- */}
          {isConnected ? (
            <Routes>
              <Route path="/" element={<CreataMultiSignTx />} />
              <Route
                path="/sign-tx-doc"
                element={<SignTheTxDoc {...hookData} />}
              />
            </Routes>
          ) : (
            // Show this if NOT connected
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
