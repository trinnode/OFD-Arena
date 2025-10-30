import React, { useEffect, useState } from "react";
import { useMarketplace } from "../../hooks/useMarketplace";
import { useHedera } from "../../hooks/useHedera";
import { NFTCard } from "./NFTCard";
import { LoadingSpinner, Card } from "../common/index";
import toast from "react-hot-toast";

/// @notice NFT marketplace component
export const NFTMarketplace: React.FC = () => {
  const { connected } = useHedera();
  const { listings, loading, buyNFT, fetchListings } = useMarketplace();
  const [buyingListingId, setBuyingListingId] = useState<string | null>(null);

  /// Load listings on mount
  useEffect(() => {
    fetchListings();
    // Refresh listings every 30 seconds
    const interval = setInterval(fetchListings, 30000);
    return () => clearInterval(interval);
  }, [fetchListings]);

  /// Handle NFT purchase
  const handleBuyNFT = async (listingId: string) => {
    if (!connected) {
      toast.error("Please connect wallet first");
      return;
    }

    setBuyingListingId(listingId);
    const result = await buyNFT(listingId);

    if (result.success) {
      toast.success("NFT purchased successfully!");
      await fetchListings();
    } else {
      toast.error(result.error || "Failed to purchase NFT");
    }
    setBuyingListingId(null);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold gradient-text mb-2">
          🛍️ Marketplace
        </h1>
        <p className="text-sm sm:text-base text-gray-400">
          Browse and trade gaming NFTs with other players
        </p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner text="Loading NFTs..." />
        </div>
      )}

      {/* Listings Grid */}
      {!loading && (
        <div className="space-y-6">
          {listings.length === 0 ? (
            <Card
              title="No NFTs for sale"
              description="Come back later when players list their NFTs"
              className="text-center py-12 sm:py-16 lg:py-20 max-w-2xl mx-auto"
            >
              <p className="text-gray-400 text-sm sm:text-base">
                Be the first to list your NFT or wait for listings to appear
              </p>
            </Card>
          ) : (
            <div>
              <p className="text-gray-400 text-sm mb-4 sm:mb-6">
                Showing {listings.length} active listing
                {listings.length !== 1 ? "s" : ""}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
                {listings.map((listing) => (
                  <NFTCard
                    key={listing.id}
                    listing={listing}
                    onBuy={handleBuyNFT}
                    loading={buyingListingId === listing.id}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Info Box */}
      <Card
        title="💡 Marketplace Info"
        className="bg-blue-500/10 border-blue-500/30 mt-8 sm:mt-10"
      >
        <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-blue-200">
          <li className="flex items-start gap-2">
            <span className="flex-shrink-0">✓</span>
            <span>All prices are in OFD stablecoin</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="flex-shrink-0">✓</span>
            <span>2.5% platform fee applied to all sales</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="flex-shrink-0">✓</span>
            <span>Community-driven oracle-free pricing mechanism</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="flex-shrink-0">✓</span>
            <span>Challenge suspicious prices with other players</span>
          </li>
        </ul>
      </Card>
    </div>
  );
};
