import { useState, useCallback, useEffect } from "react";
import { useWatchContractEvent } from "wagmi";
import { useHedera } from "./useHedera";
import type { NFTListing, ContractResponse } from "../types";
import { ListingStatusList, ListingStatusValues } from "../types";
import { CONTRACTS, ABIS } from "../contracts";

const MARKETPLACE_CONTRACT_ID = CONTRACTS.NFT_MARKETPLACE;

interface UseMarketplaceOptions {
  contractId?: string;
}

/// @notice Hook for marketplace operations
export function useMarketplace(options: UseMarketplaceOptions = {}) {
  const { executeContract, queryContract } = useHedera();
  const [listings, setListings] = useState<NFTListing[]>([]);
  const [loading, setLoading] = useState(false);
  const contractId = options.contractId || MARKETPLACE_CONTRACT_ID;

  /// @notice Fetch listing details
  const fetchListing = useCallback(
    async (listingId: string): Promise<NFTListing | null> => {
      try {
        const result = await queryContract(
          contractId,
          "getListingDetails",
          [BigInt(listingId)],
          ABIS.NFTMarketplace as unknown as readonly unknown[]
        );

        if (result.success && result.data) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const data = result.data as any[];
          const [seller, nftSerial, price, status, listedAt] = data;

          const listing: NFTListing = {
            id: listingId,
            seller,
            nftSerialNumber: nftSerial.toString(),
            price: (BigInt(price) / BigInt(10 ** 8)).toString(),
            status: ListingStatusList[Number(status)] || ("ACTIVE" as const),
            listedAt: Number(listedAt),
          };

          return listing;
        }
      } catch (error) {
        console.error("Failed to fetch listing:", error);
      }

      return null;
    },
    [queryContract, contractId]
  );

  /// @notice Fetch all listings
  const fetchListings = useCallback(async () => {
    setLoading(true);

    try {
      const result = await queryContract(
        contractId,
        "getListingCount",
        [],
        ABIS.NFTMarketplace as unknown as readonly unknown[]
      );

      if (result.success && result.data) {
        const count = Number(result.data);
        const listingsList: NFTListing[] = [];

        for (let i = 1; i <= count; i++) {
          const listing = await fetchListing(i.toString());
          if (listing && listing.status === ListingStatusValues.ACTIVE) {
            listingsList.push(listing);
          }
        }

        setListings(listingsList);
      }
    } catch (error) {
      console.error("Failed to fetch listings:", error);
    } finally {
      setLoading(false);
    }
  }, [queryContract, contractId, fetchListing]);

  /// @notice Get listing by NFT serial number
  const getListingByNFT = useCallback(
    async (nftSerialNumber: string): Promise<NFTListing | null> => {
      try {
        const result = await queryContract(
          contractId,
          "getListingByNFT",
          [BigInt(nftSerialNumber)],
          ABIS.NFTMarketplace as unknown as readonly unknown[]
        );

        if (result.success && result.data && Number(result.data) > 0) {
          return fetchListing(result.data.toString());
        }
      } catch (error) {
        console.error("Failed to get listing by NFT:", error);
      }

      return null;
    },
    [queryContract, contractId, fetchListing]
  );

  // Event watching for real-time updates
  useWatchContractEvent({
    address: contractId as `0x${string}`,
    abi: ABIS.NFTMarketplace as unknown as readonly unknown[],
    eventName: "Listed",
    onLogs: () => {
      console.log("NFT Listed event detected - refreshing listings");
      fetchListings();
    },
  });

  useWatchContractEvent({
    address: contractId as `0x${string}`,
    abi: ABIS.NFTMarketplace as unknown as readonly unknown[],
    eventName: "Sold",
    onLogs: () => {
      console.log("NFT Sold event detected - refreshing listings");
      fetchListings();
    },
  });

  useWatchContractEvent({
    address: contractId as `0x${string}`,
    abi: ABIS.NFTMarketplace as unknown as readonly unknown[],
    eventName: "Cancelled",
    onLogs: () => {
      console.log("Listing Cancelled event detected - refreshing listings");
      fetchListings();
    },
  });

  // Auto-fetch listings on mount
  useEffect(() => {
    fetchListings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /// @notice List NFT for sale
  const listNFT = useCallback(
    async (
      nftSerialNumber: string,
      price: string
    ): Promise<ContractResponse> => {
      setLoading(true);

      try {
        // Convert price to smallest unit (8 decimals for OFD)
        const priceInSmallestUnit = BigInt(price) * BigInt(10 ** 8);

        const result = await executeContract(
          contractId,
          "listNFT",
          [BigInt(nftSerialNumber), priceInSmallestUnit],
          undefined,
          ABIS.NFTMarketplace as unknown as readonly unknown[]
        );

        if (result.success) {
          await fetchListings();
        }

        return result;
      } finally {
        setLoading(false);
      }
    },
    [executeContract, contractId, fetchListings]
  );

  /// @notice Buy NFT from listing
  const buyNFT = useCallback(
    async (listingId: string): Promise<ContractResponse> => {
      setLoading(true);

      try {
        const result = await executeContract(
          contractId,
          "buyNFT",
          [BigInt(listingId)],
          undefined,
          ABIS.NFTMarketplace as unknown as readonly unknown[]
        );

        if (result.success) {
          await fetchListings();
        }

        return result;
      } finally {
        setLoading(false);
      }
    },
    [executeContract, contractId, fetchListings]
  );

  /// @notice Cancel listing
  const cancelListing = useCallback(
    async (listingId: string): Promise<ContractResponse> => {
      setLoading(true);

      try {
        const result = await executeContract(
          contractId,
          "cancelListing",
          [BigInt(listingId)],
          undefined,
          ABIS.NFTMarketplace as unknown as readonly unknown[]
        );

        if (result.success) {
          await fetchListings();
        }

        return result;
      } finally {
        setLoading(false);
      }
    },
    [executeContract, contractId, fetchListings]
  );

  /// @notice Challenge price
  const challengePrice = useCallback(
    async (listingId: string): Promise<ContractResponse> => {
      setLoading(true);

      try {
        return await executeContract(
          contractId,
          "challengePrice",
          [BigInt(listingId)],
          undefined,
          ABIS.NFTMarketplace as unknown as readonly unknown[]
        );
      } finally {
        setLoading(false);
      }
    },
    [executeContract, contractId]
  );

  /// @notice Vote on challenged price
  const voteOnPrice = useCallback(
    async (listingId: string, isFair: boolean): Promise<ContractResponse> => {
      setLoading(true);

      try {
        return await executeContract(
          contractId,
          "voteOnPrice",
          [BigInt(listingId), isFair],
          undefined,
          ABIS.NFTMarketplace as unknown as readonly unknown[]
        );
      } finally {
        setLoading(false);
      }
    },
    [executeContract, contractId]
  );

  return {
    // State
    listings,
    loading,

    // Methods
    listNFT,
    buyNFT,
    cancelListing,
    challengePrice,
    voteOnPrice,
    fetchListing,
    fetchListings,
    getListingByNFT,
  };
}
