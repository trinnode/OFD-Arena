// Wallet state types
export interface WalletState {
  accountId: string | null;
  balance: string;
  connected: boolean;
  network: "testnet" | "mainnet";
}

// Tournament types
// Enum for tournament status (maps to solidity enum)
export type TournamentStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "FINISHED"
  | "DISPUTED"
  | "CANCELLED";

export const TournamentStatusValues = {
  OPEN: "OPEN" as const,
  IN_PROGRESS: "IN_PROGRESS" as const,
  FINISHED: "FINISHED" as const,
  DISPUTED: "DISPUTED" as const,
  CANCELLED: "CANCELLED" as const,
};

export const TournamentStatusList: TournamentStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "FINISHED",
  "DISPUTED",
  "CANCELLED",
];

export interface Tournament {
  id: string;
  name: string;
  creator: string;
  entryFee: string;
  prizePool: string;
  maxPlayers: number;
  playerCount: number;
  players: string[];
  winner: string | null;
  status: TournamentStatus;
  startTime: number;
  endTime?: number;
  joinCode?: string; // Shareable join code
  currentRound?: number;
  totalRounds?: number;
  liveResults?: TournamentResult[];
}

// Live tournament results
export interface TournamentResult {
  playerId: string;
  playerAddress: string;
  score: number;
  position: number;
  timestamp: number;
}

// NFT types
// NFT rarity levels
export type Rarity = "Common" | "Rare" | "Epic" | "Legendary";

export const RarityValues = {
  Common: "Common" as const,
  Rare: "Rare" as const,
  Epic: "Epic" as const,
  Legendary: "Legendary" as const,
};

export const RarityList: Rarity[] = ["Common", "Rare", "Epic", "Legendary"];

export interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  rarity: Rarity;
  powerLevel: number;
  attributes: Array<{
    trait_type: string;
    value: string | number;
  }>;
}

export interface GameNFT {
  serialNumber: string;
  owner: string;
  metadata: NFTMetadata;
}

// Marketplace types
// Enum for listing status (maps to solidity enum)
export type ListingStatus = "ACTIVE" | "SOLD" | "CANCELLED" | "CHALLENGED";

export const ListingStatusValues = {
  ACTIVE: "ACTIVE" as const,
  SOLD: "SOLD" as const,
  CANCELLED: "CANCELLED" as const,
  CHALLENGED: "CHALLENGED" as const,
};

export const ListingStatusList: ListingStatus[] = [
  "ACTIVE",
  "SOLD",
  "CANCELLED",
  "CHALLENGED",
];

export interface NFTListing {
  id: string;
  seller: string;
  nftSerialNumber: string;
  price: string;
  status: ListingStatus;
  listedAt: number;
  metadata?: NFTMetadata;
}

// Game types
export interface PowerUp {
  id: string;
  type: "SPEED" | "SHIELD" | "ATTACK";
  duration: number;
  active: boolean;
}

export interface GameState {
  score: number;
  level: number;
  powerUps: PowerUp[];
  character: GameNFT | null;
}

// Contract response types
export interface ContractResponse {
  success: boolean;
  transactionId?: string;
  error?: string;
  data?: string | number | boolean | object | unknown;
}
