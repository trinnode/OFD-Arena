// Deployed Contract Addresses on Hedera Testnet
export const CONTRACTS = {
  TOURNAMENT_ESCROW: "0xfeee2d88b676274574577eb40da2397e36ff9fae",
  GAME_NFT: "0xf67b665811c299c5cdd12d67259fc997c79396ab",
  NFT_MARKETPLACE: "0x62317a0d272547ef62849c2050994953e1ab29e0",
  OFD_TOKEN: "0x00000000000000000000000000000000006d3Df5", // OFD Stablecoin
} as const;

export type ContractName = keyof typeof CONTRACTS;
