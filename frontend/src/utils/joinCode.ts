/// @notice Utility functions for tournament join codes
/// Join codes are short, shareable codes that encode tournament ID and network info

/// Generate a join code from tournament ID
export const generateJoinCode = (tournamentId: string): string => {
  // Format: ARENA-XXXX where XXXX is the tournament ID padded to 4 digits
  const id = parseInt(tournamentId, 10);

  // Handle invalid IDs
  if (isNaN(id) || id < 0) {
    console.error("Invalid tournament ID:", tournamentId);
    return "ARENA-0000";
  }

  const paddedId = id.toString().padStart(4, "0");
  return `ARENA-${paddedId}`;
};

/// Parse join code to get tournament ID
export const parseJoinCode = (joinCode: string): string | null => {
  try {
    // Remove spaces and convert to uppercase
    const cleaned = joinCode.replace(/\s/g, "").toUpperCase();

    // Check format: ARENA-XXXX
    const match = cleaned.match(/^ARENA-(\d{4})$/);
    if (!match) return null;

    // Extract and return tournament ID
    const id = parseInt(match[1], 10);
    return id.toString();
  } catch (error) {
    console.error("Error parsing join code:", error);
    return null;
  }
};

/// Validate join code format
export const isValidJoinCode = (joinCode: string): boolean => {
  const cleaned = joinCode.replace(/\s/g, "").toUpperCase();
  return /^ARENA-\d{4}$/.test(cleaned);
};

/// Copy join code to clipboard
export const copyJoinCode = async (joinCode: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(joinCode);
    return true;
  } catch (error) {
    console.error("Failed to copy join code:", error);
    return false;
  }
};

/// Share join code (uses Web Share API if available)
export const shareJoinCode = async (
  joinCode: string,
  tournamentName: string
): Promise<boolean> => {
  const text = `Join my tournament "${tournamentName}" on Arena Wars!\n\nJoin Code: ${joinCode}\n\nConnect your wallet and enter the code to compete!`;

  // Try Web Share API first (mobile devices)
  if (navigator.share) {
    try {
      await navigator.share({
        title: `Join ${tournamentName} Tournament`,
        text: text,
      });
      return true;
    } catch (error) {
      // User cancelled or error occurred
      console.log("Share cancelled or failed:", error);
    }
  }

  // Fallback to clipboard
  return copyJoinCode(joinCode);
};
