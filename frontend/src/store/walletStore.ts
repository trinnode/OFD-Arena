import { create } from "zustand";
import type { WalletState } from "../types";

interface WalletStore extends WalletState {
  setConnected: (connected: boolean) => void;
  setAccountId: (accountId: string | null) => void;
  setBalance: (balance: string) => void;
  setNetwork: (network: "testnet" | "mainnet") => void;
  reset: () => void;
}

const initialState: WalletState = {
  accountId: null,
  balance: "0",
  connected: false,
  network: "testnet",
};

/// @notice Wallet state management store
export const useWalletStore = create<WalletStore>((set) => ({
  ...initialState,

  setConnected: (connected: boolean) => set({ connected }),

  setAccountId: (accountId: string | null) => set({ accountId }),

  setBalance: (balance: string) => set({ balance }),

  setNetwork: (network: "testnet" | "mainnet") => set({ network }),

  reset: () => set(initialState),
}));
