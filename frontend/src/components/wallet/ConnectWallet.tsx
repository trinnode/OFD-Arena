import React from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useHedera } from "../../hooks/useHedera";

/// @notice Wallet connection component with RainbowKit modal
export const ConnectWallet: React.FC = () => {
  const { accountId, balance, formatAccountId } = useHedera();

  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        mounted,
      }) => {
        const ready = mounted;
        const connectedWallet = ready && account && chain;

        return (
          <div
            {...(!ready && {
              "aria-hidden": true,
              style: {
                opacity: 0,
                pointerEvents: "none",
                userSelect: "none",
              },
            })}
          >
            {(() => {
              if (!connectedWallet) {
                return (
                  <button
                    onClick={openConnectModal}
                    className="relative group px-4 py-2 sm:px-5 sm:py-2.5 lg:px-6 lg:py-3 bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-500 hover:to-purple-500 text-white font-game text-[10px] sm:text-xs rounded-lg transition-all duration-300 shadow-neon hover:shadow-neon-lg transform hover:scale-105"
                  >
                    <span className="flex items-center gap-1.5 sm:gap-2">
                      <span className="text-sm sm:text-base">🎮</span>
                      <span className="hidden sm:inline">CONNECT WALLET</span>
                      <span className="sm:hidden">CONNECT</span>
                    </span>
                  </button>
                );
              }

              if (chain.unsupported) {
                return (
                  <button
                    onClick={openChainModal}
                    className="relative group px-4 py-2 sm:px-5 sm:py-2.5 lg:px-6 lg:py-3 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-game text-[10px] sm:text-xs rounded-lg transition-all duration-300 shadow-neon hover:shadow-neon-lg"
                  >
                    <span className="flex items-center gap-1.5 sm:gap-2">
                      <span>⚠️</span>
                      <span className="hidden sm:inline">WRONG NETWORK</span>
                      <span className="sm:hidden">WRONG NET</span>
                    </span>
                  </button>
                );
              }

              return (
                <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
                  {/* Account Info with neon glow effect */}
                  <div className="relative group hidden md:block">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-primary-500 to-purple-600 rounded-lg blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse-slow"></div>
                    <div className="relative bg-dark-200/90 backdrop-blur-sm px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg border border-primary-500/50">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] sm:text-xs text-gray-400 font-game">
                          ACCOUNT
                        </span>
                        <span className="text-primary-400 font-mono text-xs sm:text-sm font-bold neon-text">
                          {formatAccountId(accountId || "")}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 sm:mt-1">
                        <span className="text-[10px] sm:text-xs text-gray-400 font-game">
                          BALANCE
                        </span>
                        <span className="text-green-400 font-bold text-xs sm:text-sm neon-text-green">
                          {parseFloat(balance).toFixed(2)} ℏ
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Disconnect Button with gaming style */}
                  <button
                    onClick={openAccountModal}
                    className="relative group px-3 py-2 sm:px-4 sm:py-2 bg-dark-300/90 hover:bg-dark-200 border border-primary-500/50 hover:border-primary-500 text-white font-game text-[10px] sm:text-xs rounded-lg transition-all duration-300 shadow-neon-sm hover:shadow-neon"
                  >
                    <span className="flex items-center gap-1.5 sm:gap-2">
                      <span>🔌</span>
                      <span className="hidden sm:inline">ACCOUNT</span>
                      <span className="sm:hidden">
                        {formatAccountId(accountId || "").slice(0, 6)}...
                      </span>
                    </span>
                  </button>
                </div>
              );
            })()}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
};
