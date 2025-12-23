import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Box, GlobalStyles } from "@mui/material";

// Import Components
import Navigation from "./components/Navigation";
import CreataMultiSignTx from "./components/CreataMultiSignTx";
import SignTheTxDoc from "./components/SignTheTxDoc";
import { useSigner } from "./hooks/useSigner";

// Shared Theme Constants (for Background)
const BG_GRADIENT =
  "conic-gradient(from 229deg, rgb(132, 166, 251) 0%, rgb(238, 247, 255) 17%, rgb(245, 243, 255) 47%, rgb(210, 212, 255) 53%, rgb(192, 215, 249) 100%)";

function App() {
  const hookData = useSigner();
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
          // Custom Scrollbar
          "::-webkit-scrollbar": { width: "8px" },
          "::-webkit-scrollbar-track": { background: "transparent" },
          "::-webkit-scrollbar-thumb": {
            background: "#cbd5e1",
            borderRadius: "4px",
          },
          "::-webkit-scrollbar-thumb:hover": { background: "#94a3b8" },
        }}
      />

      <Box sx={{ minHeight: "100vh", position: "relative" }}>
        {/* Global Background Implementation */}
        <Box
          sx={{
            position: "fixed",
            top: "-50%",
            left: "-50%",
            right: "-50%",
            bottom: "-50%",
            background: BG_GRADIENT,
            filter: "blur(200px)",
            zIndex: -1,
            pointerEvents: "none",
            transform: "translate3d(0,0,0)",
          }}
        />

        <Navigation {...hookData} />

        <Box component="main" sx={{ position: "relative", zIndex: 10 }}>
          <Routes>
            <Route path="/" element={<CreataMultiSignTx />} />
            <Route path="/sign-tx-doc" element={<SignTheTxDoc {...hookData}/>} />
          </Routes>
        </Box>
      </Box>
    </Router>
  );
}

export default App;
