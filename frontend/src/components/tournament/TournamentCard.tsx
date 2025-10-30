import React, { useState } from "react";
import type { Tournament, TournamentStatus } from "../../types";
import { TournamentStatusValues } from "../../types";
import { Button } from "../common/Button";
import { Badge } from "../common/index";
import { copyJoinCode } from "../../utils/joinCode";

interface TournamentCardProps {
  // Tournament data
  tournament: Tournament;
  // Callback when entering tournament
  onEnter?: (tournamentId: string) => void;
  // Whether button is loading
  loading?: boolean;
}

// Tournament card component
export const TournamentCard: React.FC<TournamentCardProps> = ({
  tournament,
  onEnter,
  loading = false,
}) => {
  const [copySuccess, setCopySuccess] = useState(false);

  // Get status color
  const getStatusVariant = (status: TournamentStatus) => {
    switch (status) {
      case "OPEN":
        return "success";
      case "IN_PROGRESS":
        return "warning";
      case "FINISHED":
        return "info";
      case "DISPUTED":
        return "error";
      default:
        return "info";
    }
  };

  // Handle copy join code
  const handleCopyJoinCode = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (tournament.joinCode) {
      const success = await copyJoinCode(tournament.joinCode);
      if (success) {
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      }
    }
  };

  // Calculate player fill percentage
  const fillPercentage = (tournament.playerCount / tournament.maxPlayers) * 100;

  // Check if tournament is joinable
  const isJoinable = tournament.status === TournamentStatusValues.OPEN;

  return (
    <div className="card-hover h-full flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between mb-4 pb-4 border-b border-primary-500/20">
        <div className="flex-1 min-w-0 pr-3">
          <h3 className="text-base sm:text-lg font-bold text-white mb-1 truncate">
            {tournament.name}
          </h3>
          <p className="text-xs text-gray-400 truncate">
            Created by {tournament.creator.slice(0, 8)}...
          </p>
        </div>
        <Badge
          variant={getStatusVariant(tournament.status)}
          className="flex-shrink-0"
        >
          {tournament.status}
        </Badge>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-dark-100 rounded-lg p-3 sm:p-4">
          <p className="text-xs text-gray-400 mb-1">Entry Fee</p>
          <p className="text-sm sm:text-base font-bold text-primary-500 truncate">
            {tournament.entryFee} OFD
          </p>
        </div>
        <div className="bg-dark-100 rounded-lg p-3 sm:p-4">
          <p className="text-xs text-gray-400 mb-1">Prize Pool</p>
          <p className="text-sm sm:text-base font-bold text-green-400 truncate">
            {tournament.prizePool} OFD
          </p>
        </div>
      </div>

      {/* Join Code (if available) */}
      {tournament.joinCode && isJoinable && (
        <div className="mb-4 p-3 sm:p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-cyan-400 mb-1">Join Code</p>
              <p className="text-sm font-bold text-white font-mono truncate">
                {tournament.joinCode}
              </p>
            </div>
            <button
              onClick={handleCopyJoinCode}
              className="p-2 hover:bg-cyan-500/20 rounded-lg transition-colors flex-shrink-0"
              title="Copy join code"
            >
              {copySuccess ? (
                <svg
                  className="w-4 h-4 text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                <svg
                  className="w-4 h-4 text-cyan-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Player Progress */}
      <div className="mb-4 flex-1">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-gray-400">Players</p>
          <p className="text-xs font-semibold text-white">
            {tournament.playerCount}/{tournament.maxPlayers}
          </p>
        </div>
        <div className="w-full h-2 bg-dark-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-linear-to-r from-primary-500 to-primary-400 transition-all duration-300"
            style={{ width: `${fillPercentage}%` }}
          />
        </div>
      </div>

      {/* Action Button */}
      <div className="mt-auto">
        {isJoinable && onEnter && (
          <Button
            onClick={() => onEnter(tournament.id)}
            loading={loading}
            fullWidth
            size="md"
          >
            ⚔️ Enter Tournament
          </Button>
        )}
        {!isJoinable && (
          <div className="text-center py-3 text-sm text-gray-400 bg-dark-100 rounded-lg">
            Tournament {tournament.status.toLowerCase()}
          </div>
        )}
      </div>
    </div>
  );
};
