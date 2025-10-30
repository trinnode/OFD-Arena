import { useState, useCallback, useEffect } from "react";
import { useAccount, useBalance, useDisconnect, useWriteContract } from "wagmi";
import { readContract } from "@wagmi/core";
import { useWalletStore } from "../store/walletStore";
import type { ContractResponse } from "../types";
import { ABIS } from "../contracts";
import { config } from "../config/wagmi";

/// @notice Hook for Hedera wallet operations with RainbowKit/Wagmi
export function useHedera() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Wagmi hooks
  const { address, isConnected } = useAccount();
  const { data: balanceData } = useBalance({
    address,
  });
  const { disconnect } = useDisconnect();
  const { writeContractAsync } = useWriteContract();

  const { accountId, balance, setConnected, setAccountId, setBalance, reset } =
    useWalletStore();

  // Sync Wagmi state to wallet store
  useEffect(() => {
    if (isConnected && address) {
      setAccountId(address);
      setConnected(true);
    } else {
      reset();
    }
  }, [isConnected, address, setAccountId, setConnected, reset]);

  // Update balance when it changes
  useEffect(() => {
    if (balanceData) {
      const balanceInHbar = Number(balanceData.formatted);
      setBalance(balanceInHbar.toFixed(4));
    }
  }, [balanceData, setBalance]);

  /// @notice Connect wallet - handled by RainbowKit ConnectButton
  const connectWallet = useCallback(async () => {
    // With RainbowKit, connection is handled by ConnectButton component
    // This function is kept for compatibility with existing code
    if (isConnected && address) {
      return { success: true };
    }
    return {
      success: false,
      error: "Please use the Connect Wallet button to connect",
    };
  }, [isConnected, address]);

  /// @notice Disconnect wallet
  const disconnectWallet = useCallback(async () => {
    disconnect();
    reset();
    setError(null);
  }, [disconnect, reset]);

  /// @notice Execute contract function using Wagmi
  const executeContract = useCallback(
    async (
      contractId: string,
      functionName: string,
      params: unknown[] = [],
      gas?: number,
      abi?: readonly unknown[]
    ): Promise<ContractResponse> => {
      if (!isConnected || !address) {
        return {
          success: false,
          error: "Wallet not connected",
        };
      }

      setLoading(true);
      setError(null);

      try {
        // Use provided ABI or default to TournamentEscrow ABI
        const contractAbi = abi || ABIS.TournamentEscrow;

        const hash = await writeContractAsync({
          address: contractId as `0x${string}`,
          abi: contractAbi as readonly unknown[],
          functionName,
          args: params,
          gas: gas ? BigInt(gas) : undefined,
        });

        return {
          success: true,
          transactionId: hash,
          data: { contractId, functionName, params },
        };
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Contract execution failed";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [isConnected, address, writeContractAsync]
  );

  /// @notice Query contract function (read-only)
  const queryContract = useCallback(
    async (
      contractId: string,
      functionName: string,
      params: unknown[] = [],
      abi?: readonly unknown[]
    ): Promise<ContractResponse> => {
      setError(null);

      try {
        // Use readContract from wagmi for proper contract queries
        const contractAbi = abi || ABIS.TournamentEscrow;
        const contractAddress = contractId as `0x${string}`;

        const result = await readContract(config, {
          address: contractAddress,
          abi: contractAbi as readonly unknown[],
          functionName: functionName,
          args: params,
        });

        return { success: true, data: result };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Query failed";
        setError(errorMsg);
        console.error("Query contract error:", err);
        return { success: false, error: errorMsg };
      }
    },
    []
  );

  /// @notice Associate token with account
  const associateToken = useCallback(
    async (tokenId: string): Promise<ContractResponse> => {
      if (!isConnected || !address) {
        return {
          success: false,
          error: "Wallet not connected",
        };
      }

      setLoading(true);
      setError(null);

      try {
        // Token association will need to be implemented through your contracts
        // or using the Hedera SDK for EVM operations
        console.log("Token association requested:", tokenId);

        // TODO: Implement actual token association logic
        return { success: true, data: { tokenId } };
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Association failed";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [isConnected, address]
  );

  /// @notice Format account ID for display
  const formatAccountId = useCallback((id: string): string => {
    if (!id) return "";
    if (id.length <= 15) return id;
    return `${id.slice(0, 6)}...${id.slice(-4)}`;
  }, []);

  /// @notice Refresh balance
  const refreshBalance = useCallback(async () => {
    if (!isConnected || !address) return;

    try {
      // Balance automatically refreshes via Wagmi's useBalance hook
      // This function is kept for compatibility
      console.log("Balance refresh triggered");
    } catch (err) {
      console.error("Failed to refresh balance:", err);
    }
  }, [isConnected, address]);

  return {
    // State
    accountId: address || accountId,
    connected: isConnected,
    balance,
    loading,
    error,
    dAppConnector: null, // No longer using DAppConnector

    // Methods
    connectWallet,
    disconnectWallet,
    executeContract,
    queryContract,
    associateToken,
    formatAccountId,
    refreshBalance,
  };
}
