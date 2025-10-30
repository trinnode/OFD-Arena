import React, { useState } from "react";
import { Modal } from "../common/Modal";
import { Button } from "../common/Button";
import { useTournament } from "../../hooks/useTournament";
import { isValidJoinCode } from "../../utils/joinCode";

interface JoinTournamentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const JoinTournamentModal: React.FC<JoinTournamentModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const { enterByJoinCode } = useTournament();

  const handleJoinCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase();
    setJoinCode(value);
    setError("");
  };

  const handleJoin = async () => {
    // Validate join code format
    if (!isValidJoinCode(joinCode)) {
      setError("Invalid join code format. Use format: ARENA-0001");
      return;
    }

    setIsJoining(true);
    setError("");

    try {
      const result = await enterByJoinCode(joinCode);

      if (result.success) {
        // Success - close modal and reset
        setJoinCode("");
        onClose();
        // Show success message (you could add a toast notification here)
        alert("Successfully joined tournament!");
      } else {
        setError(result.error || "Failed to join tournament");
      }
    } catch (err) {
      setError("An unexpected error occurred");
      console.error("Error joining tournament:", err);
    } finally {
      setIsJoining(false);
    }
  };

  const handleClose = () => {
    if (!isJoining) {
      setJoinCode("");
      setError("");
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Join Tournament">
      <div className="space-y-6">
        <div>
          <p className="text-gray-400 text-sm mb-4">
            Enter the tournament join code shared by the tournament creator.
          </p>

          <div className="space-y-2">
            <label
              htmlFor="joinCode"
              className="block text-sm font-medium text-gray-300"
            >
              Join Code
            </label>
            <input
              id="joinCode"
              type="text"
              value={joinCode}
              onChange={handleJoinCodeChange}
              placeholder="ARENA-0001"
              maxLength={10}
              disabled={isJoining}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg 
                       text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 
                       focus:ring-1 focus:ring-cyan-500 transition-all duration-200
                       disabled:opacity-50 disabled:cursor-not-allowed
                       font-mono text-lg tracking-wider"
            />
            <p className="text-xs text-gray-500">
              Format: ARENA-XXXX (e.g., ARENA-0001, ARENA-0042)
            </p>
          </div>

          {error && (
            <div className="mt-3 p-3 bg-red-500/10 border border-red-500/50 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-4 border-t border-gray-700">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isJoining}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleJoin}
            disabled={!joinCode || isJoining}
            className="flex-1"
          >
            {isJoining ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Joining...
              </span>
            ) : (
              "Join Tournament"
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
