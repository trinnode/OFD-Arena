import React, { useState } from "react";
import { Modal } from "../common/Modal";
import { Button } from "../common/Button";
import { copyJoinCode, shareJoinCode } from "../../utils/joinCode";

interface TournamentCreatedModalProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentName: string;
  joinCode: string;
  tournamentId: string;
}

export const TournamentCreatedModal: React.FC<TournamentCreatedModalProps> = ({
  isOpen,
  onClose,
  tournamentName,
  joinCode,
  tournamentId,
}) => {
  const [copySuccess, setCopySuccess] = useState(false);

  const handleCopy = async () => {
    const success = await copyJoinCode(joinCode);
    if (success) {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  const handleShare = async () => {
    await shareJoinCode(joinCode, tournamentName);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="🎉 Tournament Created!">
      <div className="space-y-6">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/20 mb-4">
            <svg
              className="w-8 h-8 text-green-400"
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
          </div>
          <h3 className="text-xl font-bold text-white mb-2">
            {tournamentName}
          </h3>
          <p className="text-gray-400 text-sm">
            Your tournament has been created successfully!
          </p>
        </div>

        <div className="bg-linear-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/50 rounded-lg p-6">
          <div className="text-center mb-4">
            <p className="text-sm text-gray-400 mb-2">
              Share this join code with players:
            </p>
            <div className="inline-flex items-center gap-2 bg-gray-900 px-6 py-4 rounded-lg border-2 border-cyan-500/50">
              <span className="text-3xl font-bold text-cyan-400 font-mono tracking-wider">
                {joinCode}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-2"
            >
              {copySuccess ? (
                <>
                  <svg
                    className="w-4 h-4"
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
                  Copied!
                </>
              ) : (
                <>
                  <svg
                    className="w-4 h-4"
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
                  Copy Code
                </>
              )}
            </Button>

            <Button
              variant="primary"
              onClick={handleShare}
              className="flex-1 flex items-center justify-center gap-2"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                />
              </svg>
              Share
            </Button>
          </div>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Tournament ID:</span>
            <span className="text-white font-mono">#{tournamentId}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Status:</span>
            <span className="text-green-400 font-medium">
              Open for Registration
            </span>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-700">
          <Button variant="secondary" onClick={onClose} className="w-full">
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
