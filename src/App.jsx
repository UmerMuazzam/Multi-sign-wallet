import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import KeplrMultiSign from "./components/MultiSigDemo";
import CreataMultiSig from "./components/CreataMultiSig";
import LocalySignTx from "./components/LocalySignTx"; 
import CreataWithMultiMnemonics from "./components/CreataLagacyTxMultiMnemonics"
import CreataModernMultiMnemonics from "./components/CreataModernTxMultiMnemonics"

function App() {
  return (
    <Router>
      <nav style={{ padding: "1rem", background: "#f5f5f5" }}> 
        <Link to="/" style={{ margin: "0 10px" }}>Keplr MultiSig </Link>
        <Link to="/creata-multisig" style={{ margin: "0 10px" }}>Creata MultiSig</Link>
        <Link to="/local-sign" style={{ margin: "0 10px" }}>Cosmos Localy Sign Tx</Link>
        {/* <Link to="/creatamultiple-account-modern" style={{ margin: "0 10px" }}>Creata Multi mnemonic sign Tx</Link> */}
        <Link to="/creatamultiple-account" style={{ margin: "0 10px" }}>Creata Lagacy Multi mnemonic sign Tx</Link>
      </nav>

      <Routes> 
        <Route path="/" element={<KeplrMultiSign />} />
        <Route path="/creata-multisig" element={<CreataMultiSig />} />
        <Route path="/local-sign" element={<LocalySignTx />} />
        <Route path="/creatamultiple-account-modern" element={<CreataModernMultiMnemonics />} />
        <Route path="/creatamultiple-account" element={<CreataWithMultiMnemonics />} />
      </Routes>
    </Router>
  );
}

export default App;
