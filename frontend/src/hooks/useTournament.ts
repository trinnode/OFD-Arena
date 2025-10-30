import { useState, useCallback, useEffect } from "react";
import { useHedera } from "./useHedera";
import { useWalletStore } from "../store/walletStore";
import { useWatchContractEvent } from "wagmi";
import type { Tournament, ContractResponse } from "../types";
import { TournamentStatusList } from "../types";
import { CONTRACTS, ABIS } from "../contracts";
import { generateJoinCode } from "../utils/joinCode";
import { addTournamentToHistory } from "../utils/userActivity";

const TOURNAMENT_CONTRACT_ID = CONTRACTS.TOURNAMENT_ESCROW;

interface UseTournamentOptions {
  contractId?: string;
}

/// @notice Hook for tournament operations
export function useTournament(options: UseTournamentOptions = {}) {
  const { executeContract, queryContract } = useHedera();
  const accountId = useWalletStore((state) => state.accountId);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(false);
  const contractId = options.contractId || TOURNAMENT_CONTRACT_ID;

  // Watch for TournamentCreated events to auto-refresh
  useWatchContractEvent({
    address: contractId as `0x${string}`,
    abi: ABIS.TournamentEscrow,
    eventName: "TournamentCreated",
    onLogs: () => {
      console.log("TournamentCreated event detected, refreshing...");
      fetchTournaments();
    },
  });

  // Watch for PlayerEntered events to update tournament list
  useWatchContractEvent({
    address: contractId as `0x${string}`,
    abi: ABIS.TournamentEscrow,
    eventName: "PlayerEntered",
    onLogs: () => {
      console.log("PlayerEntered event detected, refreshing...");
      fetchTournaments();
    },
  });

  // Watch for WinnerDeclared events
  useWatchContractEvent({
    address: contractId as `0x${string}`,
    abi: ABIS.TournamentEscrow,
    eventName: "WinnerDeclared",
    onLogs: () => {
      console.log("WinnerDeclared event detected, refreshing...");
      fetchTournaments();
    },
  });

  // Auto-fetch tournaments on mount
  useEffect(() => {
    fetchTournaments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /// @notice Create new tournament
  const createTournament = useCallback(
    async (
      name: string,
      entryFee: string,
      maxPlayers: number
    ): Promise<ContractResponse> => {
      setLoading(true);

      try {
        // Convert entry fee to smallest unit (8 decimals for OFD)
        const feeInSmallestUnit = BigInt(entryFee) * BigInt(10 ** 8);

        const result = await executeContract(
          contractId,
          "createTournament",
          [name, feeInSmallestUnit, maxPlayers],
          undefined,
          ABIS.TournamentEscrow
        );

        if (result.success && result.transactionId) {
          // Refresh tournament list
          await fetchTournaments();

          // Get the new tournament ID (last tournament)
          const countResult = await queryContract(
            contractId,
            "getTournamentCount",
            [],
            ABIS.TournamentEscrow
          );

          console.log("Tournament count query result:", countResult);

          if (countResult.success && countResult.data) {
            // Tournament IDs start at 1, so the new tournament ID equals the count
            const tournamentId = countResult.data.toString();

            console.log("New tournament ID:", tournamentId);

            // Add to history
            if (accountId) {
              addTournamentToHistory(accountId, {
                tournamentId,
                name,
                entryFee,
                status: "OPEN",
                playerCount: 0,
                maxPlayers,
                joinedAt: Date.now(),
                isCreator: true,
              });
            }

            // Return the tournament ID in the result
            return {
              ...result,
              data: tournamentId,
            };
          } else {
            console.error("Failed to get tournament count:", countResult);
          }
        }

        return result;
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [executeContract, contractId, queryContract, accountId]
  );

  /// @notice Enter tournament
  const enterTournament = useCallback(
    async (tournamentId: string): Promise<ContractResponse> => {
      setLoading(true);

      try {
        const result = await executeContract(
          contractId,
          "enterTournament",
          [BigInt(tournamentId)],
          undefined,
          ABIS.TournamentEscrow
        );

        if (result.success) {
          // Fetch updated tournament details
          const tournament = await fetchTournament(tournamentId);

          // Add to user history
          if (tournament && accountId) {
            addTournamentToHistory(accountId, {
              tournamentId,
              name: tournament.name,
              entryFee: tournament.entryFee,
              status: tournament.status,
              playerCount: tournament.playerCount,
              maxPlayers: tournament.maxPlayers,
              joinedAt: Date.now(),
              isCreator: false,
            });
          }
        }

        return result;
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [executeContract, contractId, accountId]
  );

  /// @notice Start tournament
  const startTournament = useCallback(
    async (tournamentId: string): Promise<ContractResponse> => {
      setLoading(true);

      try {
        return await executeContract(
          contractId,
          "startTournament",
          [BigInt(tournamentId)],
          undefined,
          ABIS.TournamentEscrow
        );
      } finally {
        setLoading(false);
      }
    },
    [executeContract, contractId]
  );

  /// @notice Declare winner
  const declareWinner = useCallback(
    async (
      tournamentId: string,
      winnerAddress: string
    ): Promise<ContractResponse> => {
      setLoading(true);

      try {
        return await executeContract(
          contractId,
          "declareWinner",
          [BigInt(tournamentId), winnerAddress],
          undefined,
          ABIS.TournamentEscrow
        );
      } finally {
        setLoading(false);
      }
    },
    [executeContract, contractId]
  );

  /// @notice Claim prize
  const claimPrize = useCallback(
    async (tournamentId: string): Promise<ContractResponse> => {
      setLoading(true);

      try {
        return await executeContract(
          contractId,
          "claimPrize",
          [BigInt(tournamentId)],
          undefined,
          ABIS.TournamentEscrow
        );
      } finally {
        setLoading(false);
      }
    },
    [executeContract, contractId]
  );

  /// @notice Challenge tournament
  const challengeTournament = useCallback(
    async (tournamentId: string): Promise<ContractResponse> => {
      setLoading(true);

      try {
        return await executeContract(
          contractId,
          "challengeTournament",
          [BigInt(tournamentId)],
          undefined,
          ABIS.TournamentEscrow
        );
      } finally {
        setLoading(false);
      }
    },
    [executeContract, contractId]
  );

  /// @notice Fetch tournament details
  const fetchTournament = useCallback(
    async (tournamentId: string): Promise<Tournament | null> => {
      try {
        const result = await queryContract(
          contractId,
          "getTournamentDetails",
          [BigInt(tournamentId)],
          ABIS.TournamentEscrow
        );

        if (result.success && result.data) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const data = result.data as any[];
          const [name, creator, fee, prize, max, count, winner, status] = data;

          const tournament: Tournament = {
            id: tournamentId,
            name,
            creator,
            entryFee: (BigInt(fee) / BigInt(10 ** 8)).toString(),
            prizePool: (BigInt(prize) / BigInt(10 ** 8)).toString(),
            maxPlayers: Number(max),
            playerCount: Number(count),
            players: [],
            winner:
              winner !== "0x0000000000000000000000000000000000000000"
                ? winner
                : null,
            status: TournamentStatusList[Number(status)] || ("OPEN" as const),
            startTime: Date.now(),
            joinCode: generateJoinCode(tournamentId),
          };

          return tournament;
        }
      } catch (error) {
        console.error("Failed to fetch tournament:", error);
      }

      return null;
    },
    [queryContract, contractId]
  );

  /// @notice Fetch all tournaments
  const fetchTournaments = useCallback(async () => {
    setLoading(true);

    try {
      const result = await queryContract(
        contractId,
        "getTournamentCount",
        [],
        ABIS.TournamentEscrow
      );

      if (result.success && result.data) {
        const count = Number(result.data);
        const tournamentsList: Tournament[] = [];

        for (let i = 1; i <= count; i++) {
          const tournament = await fetchTournament(i.toString());
          if (tournament) {
            tournamentsList.push(tournament);
          }
        }

        setTournaments(tournamentsList);
      }
    } catch (error) {
      console.error("Failed to fetch tournaments:", error);
    } finally {
      setLoading(false);
    }
  }, [queryContract, contractId, fetchTournament]);

  /// @notice Refund tournament (in case of cancellation)
  const refundTournament = useCallback(
    async (tournamentId: string): Promise<ContractResponse> => {
      setLoading(true);

      try {
        return await executeContract(
          contractId,
          "refundTournament",
          [BigInt(tournamentId)],
          undefined,
          ABIS.TournamentEscrow
        );
      } finally {
        setLoading(false);
      }
    },
    [executeContract, contractId]
  );

  /// @notice Enter tournament by join code
  const enterByJoinCode = useCallback(
    async (joinCode: string): Promise<ContractResponse> => {
      const { parseJoinCode } = await import("../utils/joinCode");
      const tournamentId = parseJoinCode(joinCode);

      if (!tournamentId) {
        return {
          success: false,
          error: "Invalid join code format. Use format: ARENA-0001",
        };
      }

      // Check if tournament exists
      const tournament = await fetchTournament(tournamentId);
      if (!tournament) {
        return {
          success: false,
          error: "Tournament not found. Please check the join code.",
        };
      }

      // Enter the tournament
      return enterTournament(tournamentId);
    },
    [fetchTournament, enterTournament]
  );

  return {
    // State
    tournaments,
    loading,

    // Methods
    createTournament,
    enterTournament,
    enterByJoinCode,
    startTournament,
    declareWinner,
    claimPrize,
    challengeTournament,
    fetchTournament,
    fetchTournaments,
    refundTournament,
  };
}
