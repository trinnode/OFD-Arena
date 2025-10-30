import TournamentEscrowABI from "./TournamentEscrow.json";
import NFTMarketplaceABI from "./NFTMarketplace.json";
import GameNFTABI from "./GameNFT.json";

export { CONTRACTS } from "./addresses";

export const ABIS = {
  TournamentEscrow: TournamentEscrowABI,
  NFTMarketplace: NFTMarketplaceABI,
  GameNFT: GameNFTABI,
} as const;

export type { ContractName } from "./addresses";
