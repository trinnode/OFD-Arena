import React from "react";
import type { NFTListing, Rarity } from "../../types";
import { ListingStatusValues } from "../../types";
import { Button } from "../common/Button";
import { Badge } from "../common/index";

interface NFTCardProps {
  // NFT listing data
  listing: NFTListing;
  // Callback to buy NFT
  onBuy?: (listingId: string) => void;
  // Whether buy button is loading
  loading?: boolean;
}

// NFT card for marketplace
export const NFTCard: React.FC<NFTCardProps> = ({
  listing,
  onBuy,
  loading = false,
}) => {
  // Get rarity color for gradient
  const getRarityGradient = (rarity?: Rarity) => {
    switch (rarity) {
      case "Legendary":
        return "from-yellow-500 via-orange-500 to-red-500";
      case "Epic":
        return "from-purple-500 via-pink-500 to-rose-500";
      case "Rare":
        return "from-blue-500 via-cyan-500 to-teal-500";
      default:
        return "from-gray-500 to-gray-600";
    }
  };

  // Get rarity badge variant
  const getRarityBadgeVariant = (rarity?: Rarity) => {
    switch (rarity) {
      case "Legendary":
        return "warning";
      case "Epic":
        return "info";
      case "Rare":
        return "success";
      default:
        return "info";
    }
  };

  const isBuyable = listing.status === ListingStatusValues.ACTIVE && onBuy;

  return (
    <div className="card-hover overflow-hidden group h-full flex flex-col">
      {/* NFT Image Placeholder */}
      <div
        className={`relative h-40 sm:h-48 bg-gradient-to-br ${getRarityGradient(
          listing.metadata?.rarity
        )} rounded-lg mb-4 flex items-center justify-center overflow-hidden`}
      >
        {/* Placeholder Content */}
        <div className="text-center">
          <div className="text-5xl sm:text-6xl mb-2">🎮</div>
          <p className="text-sm sm:text-base text-white/80 font-semibold">
            NFT #{listing.nftSerialNumber}
          </p>
        </div>

        {/* Status Badge */}
        {listing.status !== ListingStatusValues.ACTIVE && (
          <div className="absolute top-2 sm:top-3 right-2 sm:right-3">
            <Badge
              variant={
                listing.status === ListingStatusValues.SOLD
                  ? "success"
                  : "error"
              }
            >
              {listing.status}
            </Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="space-y-3 flex-1 flex flex-col">
        {/* Name and Rarity */}
        <div className="pb-3 border-b border-primary-500/20">
          <h3 className="text-base sm:text-lg font-bold text-white mb-2 truncate">
            {listing.metadata?.name || "Gaming NFT"}
          </h3>
          {listing.metadata?.rarity && (
            <Badge variant={getRarityBadgeVariant(listing.metadata.rarity)}>
              {listing.metadata.rarity}
            </Badge>
          )}
        </div>

        {/* Stats */}
        {listing.metadata && (
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="bg-dark-100 p-2 sm:p-3 rounded">
              <p className="text-xs text-gray-400">Power Level</p>
              <p className="font-bold text-primary-500 truncate">
                {listing.metadata.powerLevel}
              </p>
            </div>
            <div className="bg-dark-100 p-2 sm:p-3 rounded">
              <p className="text-xs text-gray-400">Listed</p>
              <p className="font-bold text-gray-300 text-xs sm:text-sm truncate">
                {new Date(listing.listedAt * 1000).toLocaleDateString()}
              </p>
            </div>
          </div>
        )}

        {/* Price */}
        <div className="bg-dark-100 p-3 sm:p-4 rounded-lg mt-3">
          <p className="text-xs text-gray-400 mb-1">Price</p>
          <p className="text-xl sm:text-2xl font-bold text-primary-500 truncate">
            {listing.price} OFD
          </p>
        </div>

        {/* Seller Info */}
        <p className="text-xs text-gray-500 truncate">
          Seller: {listing.seller.slice(0, 8)}...
        </p>

        {/* Buy Button */}
        <div className="mt-auto pt-2">
          {isBuyable && (
            <Button
              onClick={() => onBuy(listing.id)}
              loading={loading}
              fullWidth
              size="md"
            >
              💳 Buy Now
            </Button>
          )}
          {listing.status !== ListingStatusValues.ACTIVE && (
            <div className="text-center py-3 text-sm text-gray-400 bg-dark-100 rounded-lg">
              {listing.status}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
