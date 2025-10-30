import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { defineChain } from "viem";

// Define Hedera Testnet as a custom chain
export const hederaTestnet = defineChain({
  id: 296,
  name: "Hedera Testnet",
  nativeCurrency: {
    decimals: 18,
    name: "HBAR",
    symbol: "HBAR",
  },
  rpcUrls: {
    default: {
      http: ["https://testnet.hashio.io/api"],
    },
    public: {
      http: ["https://testnet.hashio.io/api"],
    },
  },
  blockExplorers: {
    default: {
      name: "HashScan",
      url: "https://hashscan.io/testnet",
    },
  },
  testnet: true,
});

// Wagmi config with RainbowKit
export const config = getDefaultConfig({
  appName: "Hedera Arena Wars",
  projectId:
    import.meta.env.VITE_WALLETCONNECT_PROJECT_ID ||
    "a3c8bffd032d1f0fd12d66e04fbb9ba3",
  chains: [hederaTestnet],
  ssr: false,
});
