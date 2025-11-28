"use client";

import { useEffect, useState } from "react";
import { BrowserProvider, Contract, ethers } from "ethers";
import { JsonRpcSigner } from "ethers";

const CONTRACT_ADDRESS = "YOUR_CONTRACT_ADDRESS";
const ABI = [
  {
    inputs: [
      { internalType: "int256", name: "a", type: "int256" },
      { internalType: "int256", name: "b", type: "int256" },
    ],
    name: "add",
    outputs: [{ internalType: "int256", name: "", type: "int256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "int256", name: "a", type: "int256" },
      { internalType: "int256", name: "b", type: "int256" },
    ],
    name: "subtract",
    outputs: [{ internalType: "int256", name: "", type: "int256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "int256", name: "a", type: "int256" },
      { internalType: "int256", name: "b", type: "int256" },
    ],
    name: "multiply",
    outputs: [{ internalType: "int256", name: "", type: "int256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "int256", name: "a", type: "int256" },
      { internalType: "int256", name: "b", type: "int256" },
    ],
    name: "divide",
    outputs: [{ internalType: "int256", name: "", type: "int256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
];

export default function Calculator() {
  const [num1, setNum1] = useState("");
  const [num2, setNum2] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null);
  const [contract, setContract] = useState<Contract | null>(null);
  const [connected, setConnected] = useState(false);

  const connectWallet = async () => {
    if (typeof window.ethereum !== "undefined") {
      try {
        await window.ethereum.request({ method: "eth_requestAccounts" });
        const web3Provider = new BrowserProvider(window.ethereum);

        // Get chain ID directly from ethereum provider
        const chainId = await window.ethereum.request({ method: "eth_chainId" });

        if (parseInt(chainId, 16) !== 1337) {
          // Add Ganache network if not already added
          try {
            await window.ethereum.request({
              method: "wallet_addEthereumChain",
              params: [
                {
                  chainId: "0x539", // 1337 in hex
                  chainName: "Ganache",
                  rpcUrls: ["http://127.0.0.1:7545"],
                  nativeCurrency: {
                    name: "ETH",
                    symbol: "ETH",
                    decimals: 18,
                  },
                },
              ],
            });
          } catch (addError) {
            console.error("Error adding Ganache network:", addError);
          }
          alert("Please connect to Ganache network");
          return;
        }

        const signer = await web3Provider.getSigner();
        setProvider(web3Provider);
        setSigner(signer);
        setContract(new Contract(CONTRACT_ADDRESS, ABI, signer));
        setConnected(true);
      } catch (error) {
        console.error("Error connecting to MetaMask:", error);
        alert("Failed to connect to MetaMask");
      }
    } else {
      alert("Please install MetaMask");
    }
  };

  const handleCalculation = async (operation: "add" | "subtract" | "multiply" | "divide") => {
    if (!contract) {
      alert("Please connect to MetaMask first");
      return;
    }

    if (!num1 || !num2) {
      alert("Please enter both numbers");
      return;
    }

    try {
      const tx = await contract[operation](parseInt(num1), parseInt(num2));
      const receipt = await tx.wait();
      setResult(tx.toString());
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-6">
      <h1 className="text-3xl font-bold mb-4">Blockchain Calculator</h1>

      {!connected ? (
        <button
          onClick={connectWallet}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mb-4"
        >
          Connect Wallet
        </button>
      ) : (
        <>
          <div className="flex space-x-2 mb-4">
            <input
              type="number"
              placeholder="Enter first number"
              value={num1}
              onChange={e => setNum1(e.target.value)}
              className="p-2 text-black rounded"
            />
            <input
              type="number"
              placeholder="Enter second number"
              value={num2}
              onChange={e => setNum2(e.target.value)}
              className="p-2 text-black rounded"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleCalculation("add")}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Add
            </button>
            <button
              onClick={() => handleCalculation("subtract")}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Subtract
            </button>
            <button
              onClick={() => handleCalculation("multiply")}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Multiply
            </button>
            <button
              onClick={() => handleCalculation("divide")}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Divide
            </button>
          </div>
          {result !== null && <p className="mt-4 text-xl">Result: {result}</p>}
        </>
      )}
    </div>
  );
}
