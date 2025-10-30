export const CONTRACT_ABI = [
  {
    "inputs": [{"internalType": "uint256", "name": "_productId", "type": "uint256"}, {"internalType": "string", "name": "_title", "type": "string"}, {"internalType": "uint256", "name": "_price", "type": "uint256"}],
    "name": "registerProduct",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256", "name": "_productId", "type": "uint256"}],
    "name": "verifyProduct",
    "outputs": [{"internalType": "bool", "name": "exists", "type": "bool"}, {"internalType": "string", "name": "title", "type": "string"}, {"internalType": "uint256", "name": "price", "type": "uint256"}, {"internalType": "address", "name": "manufacturer", "type": "address"}, {"internalType": "uint256", "name": "timestamp", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  }
];