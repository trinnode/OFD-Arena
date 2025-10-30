import { useState } from "react";
import { Toaster } from "react-hot-toast";
import { ConnectWallet } from "./components/wallet/ConnectWallet";
import { TournamentList } from "./components/tournament/TournamentList";
import { NFTMarketplace } from "./components/marketplace/NFTMarketplace";
import { GameCanvas } from "./components/game/GameCanvas";
import { GameModal } from "./components/game/GameModal";
import { useWalletStore } from "./store/walletStore";

type TabType = "tournaments" | "marketplace";

function App() {
  // Local UI state for tab navigation
  const [activeTab, setActiveTab] = useState<TabType>("tournaments");
  const [isGameModalOpen, setIsGameModalOpen] = useState(false);

  // Wallet state from Zustand store
  const { connected } = useWalletStore();

  // Navigation tabs configuration
  const tabs: {
    id: TabType;
    label: string;
    icon: string;
    description: string;
  }[] = [
    {
      id: "tournaments",
      label: "TOURNAMENTS",
      icon: "🏆",
      description: "Compete & Win",
    },
    {
      id: "marketplace",
      label: "BAZAAR",
      icon: "⚔️",
      description: "Trade Assets",
    },
  ];

  // Render active tab content
  const renderTabContent = () => {
    if (!connected) {
      return (
        <div className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden px-4 sm:px-6 lg:px-8">
          {/* Animated particles background */}
          <div className="particles-bg"></div>

          {/* Animated gradient background */}
          <div className="absolute inset-0 bg-gradient-radial from-primary-500/10 via-transparent to-transparent animate-pulse-slow"></div>

          {/* Content */}
          <div className="relative z-10 text-center w-full max-w-5xl">
            {/* Logo with glitch effect */}
            <div className="mb-6 sm:mb-8 animate-scale-in">
              <h1
                className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-game gradient-text mb-2 glitch float-animation px-2"
                data-text="⚔️ ARENA WARS"
              >
                ⚔️ ARENA WARS
              </h1>
              <div className="h-1 w-32 sm:w-40 md:w-48 mx-auto bg-gradient-to-r from-transparent via-primary-500 to-transparent"></div>
            </div>

            {/* Subtitle */}
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-300 mb-3 sm:mb-4 animate-fade-in-slow px-4">
              <span className="neon-text-purple">GameFi</span> meets{" "}
              <span className="neon-text">Hedera</span>
            </p>

            <p className="text-xs sm:text-sm md:text-base lg:text-lg text-gray-400 mb-8 sm:mb-10 lg:mb-12 max-w-2xl mx-auto animate-fade-in-slow px-4">
              Battle in tournaments, trade legendary NFTs, and dominate the
              arena with{" "}
              <span className="text-primary-400 font-semibold">
                oracle-free mechanics
              </span>
            </p>

            {/* Connect button with enhanced styling */}
            <div className="animate-slide-in-bottom mb-10 sm:mb-12 lg:mb-16">
              <div className="relative inline-block">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary-500 via-purple-500 to-primary-500 rounded-lg blur opacity-75 group-hover:opacity-100 animate-gradient-shift"></div>
                <div className="relative">
                  <ConnectWallet />
                </div>
              </div>
            </div>

            {/* Feature highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 lg:gap-6 max-w-4xl mx-auto animate-fade-in-slow px-2">
              {[
                { icon: "⚔️", title: "BATTLE", desc: "Real-time PvP combat" },
                { icon: "🏆", title: "COMPETE", desc: "Fair tournaments" },
                { icon: "💎", title: "EARN", desc: "Trade rare NFTs" },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="card-neon p-4 sm:p-5 lg:p-6 hover:scale-105 transition-transform duration-300 cursor-pointer"
                  style={{ animationDelay: `${i * 0.1}s` }}
                  onClick={() => {
                    if (i === 0) setIsGameModalOpen(true);
                  }}
                >
                  <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">
                    {feature.icon}
                  </div>
                  <h3 className="font-game text-xs sm:text-sm text-primary-400 mb-1 sm:mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-gray-400">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // Connected state: render requested tab
    switch (activeTab) {
      case "tournaments":
        return <TournamentList />;
      case "marketplace":
        return <NFTMarketplace />;
      default:
        return <TournamentList />;
    }
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 bg-gaming-gradient -z-10"></div>
      <div className="fixed inset-0 particles-bg -z-10"></div>

      {/* Header with glassmorphism */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-dark-400/80 border-b border-primary-500/20 shadow-2xl">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary-500 to-purple-500 rounded-lg blur opacity-50 animate-pulse-slow"></div>
                <span className="relative text-base sm:text-lg md:text-xl lg:text-2xl font-game neon-text whitespace-nowrap">
                  ⚔️ ARENA WARS
                </span>
              </div>
            </div>

            {/* Wallet Connect Button */}
            <div className="flex-shrink-0">
              <ConnectWallet />
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs with gaming style */}
      {connected && (
        <nav className="sticky top-[57px] sm:top-[65px] md:top-[73px] z-40 backdrop-blur-lg bg-dark-300/70 border-b border-primary-500/20">
          <div className="max-w-7xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8">
            <div className="flex space-x-1 overflow-x-auto scrollbar-hide">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`group relative px-4 sm:px-5 md:px-6 py-3 sm:py-4 font-game text-xs transition-all duration-300 whitespace-nowrap flex-shrink-0 ${
                    activeTab === tab.id
                      ? "text-primary-400"
                      : "text-gray-400 hover:text-gray-200"
                  }`}
                >
                  {/* Neon glow effect on active */}
                  {activeTab === tab.id && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary-500/20 to-transparent animate-gradient-shift"></div>
                  )}

                  {/* Content */}
                  <div className="relative flex flex-col items-center">
                    <span className="text-xl sm:text-2xl mb-1">{tab.icon}</span>
                    <span className="mb-0.5 text-[10px] sm:text-xs">
                      {tab.label}
                    </span>
                    <span className="text-[8px] text-gray-500 group-hover:text-gray-400 transition-colors hidden sm:block">
                      {tab.description}
                    </span>
                  </div>

                  {/* Active indicator */}
                  {activeTab === tab.id && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary-500 to-transparent animate-glow"></div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </nav>
      )}

      {/* Main Content with fade-in */}
      <main className="relative z-10 animate-fade-in pb-20 sm:pb-24">
        {renderTabContent()}
      </main>

      {/* Footer with gaming theme */}
      {connected && (
        <footer className="relative mt-12 sm:mt-16 lg:mt-20 border-t border-primary-500/20 backdrop-blur-lg bg-dark-400/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7 lg:gap-8">
              {/* Branding */}
              <div className="sm:col-span-2">
                <h3 className="text-xl sm:text-2xl font-game gradient-text mb-3 sm:mb-4">
                  ⚔️ ARENA WARS
                </h3>
                <p className="text-gray-400 text-xs sm:text-sm leading-relaxed mb-4">
                  The ultimate GameFi platform on Hedera. Battle in real-time
                  tournaments, collect legendary NFTs, and dominate the
                  leaderboards with on-chain verified results.
                </p>
                <div className="flex space-x-3 sm:space-x-4">
                  {["🎮", "🏆", "⚔️", "💎"].map((icon, i) => (
                    <div
                      key={i}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-dark-200/50 border border-primary-500/30 flex items-center justify-center hover:border-primary-500 hover:scale-110 transition-all duration-300 cursor-pointer"
                    >
                      <span className="text-base sm:text-lg">{icon}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Links */}
              <div>
                <h3 className="text-xs sm:text-sm font-game text-primary-400 mb-3 sm:mb-4 tracking-wider">
                  PLATFORM
                </h3>
                <ul className="space-y-2 sm:space-y-3 text-gray-400 text-xs sm:text-sm">
                  <li className="hover:text-primary-400 transition-colors cursor-pointer flex items-center gap-2">
                    <span className="text-primary-500">▸</span> Battle Arena
                  </li>
                  <li className="hover:text-primary-400 transition-colors cursor-pointer flex items-center gap-2">
                    <span className="text-primary-500">▸</span> Tournaments
                  </li>
                  <li className="hover:text-primary-400 transition-colors cursor-pointer flex items-center gap-2">
                    <span className="text-primary-500">▸</span> NFT Bazaar
                  </li>
                  <li className="hover:text-primary-400 transition-colors cursor-pointer flex items-center gap-2">
                    <span className="text-primary-500">▸</span> Leaderboards
                  </li>
                </ul>
              </div>

              {/* Network Info */}
              <div>
                <h3 className="text-xs sm:text-sm font-game text-purple-400 mb-3 sm:mb-4 tracking-wider">
                  NETWORK
                </h3>
                <ul className="space-y-2 sm:space-y-3 text-gray-400 text-xs sm:text-sm">
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse flex-shrink-0"></span>
                    <span>Hedera Testnet</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse flex-shrink-0"></span>
                    <span>Smart Contracts</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse flex-shrink-0"></span>
                    <span>OFD Stablecoin</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse flex-shrink-0"></span>
                    <span>HTS NFTs</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Copyright */}
            <div className="border-t border-primary-500/10 mt-6 sm:mt-7 lg:mt-8 pt-6 sm:pt-7 lg:pt-8 text-center">
              <p className="text-gray-500 text-[10px] sm:text-xs font-game">
                © 2024 ARENA WARS • POWERED BY{" "}
                <span className="text-primary-400">HEDERA</span>
              </p>
            </div>
          </div>
        </footer>
      )}

      {/* Toast Notifications with gaming theme */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          className: "font-game",
          style: {
            background: "rgba(17, 17, 27, 0.95)",
            color: "#fff",
            border: "2px solid #f97316",
            borderRadius: "8px",
            backdropFilter: "blur(10px)",
            fontSize: "10px",
          },
          success: {
            iconTheme: {
              primary: "#4ade80",
              secondary: "#11111b",
            },
          },
          error: {
            iconTheme: {
              primary: "#ef4444",
              secondary: "#11111b",
            },
          },
        }}
      />

      {/* Floating Play Games Button */}
      {connected && (
        <button
          onClick={() => setIsGameModalOpen(true)}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 lg:bottom-8 lg:right-8 z-40 group"
          aria-label="Open games"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-primary-500 via-purple-500 to-primary-500 rounded-full blur opacity-75 group-hover:opacity-100 animate-gradient-shift"></div>
          <div className="relative px-4 py-3 sm:px-5 sm:py-3 lg:px-6 lg:py-4 bg-dark-200 rounded-full border-2 border-primary-500 shadow-neon hover:shadow-neon-lg transform hover:scale-110 transition-all duration-300">
            <span className="flex items-center gap-2 font-game text-[10px] sm:text-xs text-white">
              <span className="text-xl sm:text-2xl">🎮</span>
              <span className="hidden sm:inline">PLAY GAMES</span>
              <span className="sm:hidden">PLAY</span>
            </span>
          </div>
        </button>
      )}

      {/* Game Modal */}
      <GameModal
        isOpen={isGameModalOpen}
        onClose={() => setIsGameModalOpen(false)}
      >
        <GameCanvas />
      </GameModal>
    </div>
  );
}

export default App;
