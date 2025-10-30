/// @notice Utility functions for managing tournament and game history in localStorage
export interface TournamentHistory {
  tournamentId: string;
  name: string;
  entryFee: string;
  status: string;
  playerCount: number;
  maxPlayers: number;
  joinedAt: number;
  finishedAt?: number;
  prize?: string;
  position?: number;
  isCreator: boolean;
}

export interface GameHistory {
  gameType: string;
  score: number;
  playedAt: number;
  duration: number;
}

export interface UserActivity {
  address: string;
  tournaments: TournamentHistory[];
  games: GameHistory[];
  totalGamesPlayed: number;
  totalTournamentsEntered: number;
  totalPrizesWon: string;
}

const STORAGE_KEY = "arena_wars_user_activity";

/// Get user activity from localStorage
export const getUserActivity = (address: string): UserActivity => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return createEmptyActivity(address);

    const allActivities = JSON.parse(stored) as Record<string, UserActivity>;
    return allActivities[address.toLowerCase()] || createEmptyActivity(address);
  } catch (error) {
    console.error("Error reading user activity:", error);
    return createEmptyActivity(address);
  }
};

/// Save user activity to localStorage
export const saveUserActivity = (activity: UserActivity): void => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const allActivities = stored
      ? (JSON.parse(stored) as Record<string, UserActivity>)
      : {};

    allActivities[activity.address.toLowerCase()] = activity;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allActivities));
  } catch (error) {
    console.error("Error saving user activity:", error);
  }
};

/// Add tournament to user history
export const addTournamentToHistory = (
  address: string,
  tournament: TournamentHistory
): void => {
  const activity = getUserActivity(address);

  // Check if tournament already exists
  const existingIndex = activity.tournaments.findIndex(
    (t) => t.tournamentId === tournament.tournamentId
  );

  if (existingIndex >= 0) {
    // Update existing tournament
    activity.tournaments[existingIndex] = tournament;
  } else {
    // Add new tournament
    activity.tournaments.unshift(tournament);
    activity.totalTournamentsEntered++;
  }

  // Update total prizes if tournament is finished
  if (tournament.prize && tournament.finishedAt) {
    const currentTotal = parseFloat(activity.totalPrizesWon || "0");
    const newPrize = parseFloat(tournament.prize);
    activity.totalPrizesWon = (currentTotal + newPrize).toString();
  }

  saveUserActivity(activity);
};

/// Add game to user history
export const addGameToHistory = (address: string, game: GameHistory): void => {
  const activity = getUserActivity(address);

  activity.games.unshift(game);
  activity.totalGamesPlayed++;

  // Keep only last 100 games
  if (activity.games.length > 100) {
    activity.games = activity.games.slice(0, 100);
  }

  saveUserActivity(activity);
};

/// Update tournament status in history
export const updateTournamentInHistory = (
  address: string,
  tournamentId: string,
  updates: Partial<TournamentHistory>
): void => {
  const activity = getUserActivity(address);

  const tournamentIndex = activity.tournaments.findIndex(
    (t) => t.tournamentId === tournamentId
  );

  if (tournamentIndex >= 0) {
    activity.tournaments[tournamentIndex] = {
      ...activity.tournaments[tournamentIndex],
      ...updates,
    };
    saveUserActivity(activity);
  }
};

/// Create empty activity structure
const createEmptyActivity = (address: string): UserActivity => ({
  address: address.toLowerCase(),
  tournaments: [],
  games: [],
  totalGamesPlayed: 0,
  totalTournamentsEntered: 0,
  totalPrizesWon: "0",
});

/// Get tournament statistics
export const getTournamentStats = (address: string) => {
  const activity = getUserActivity(address);
  const tournaments = activity.tournaments;

  return {
    total: tournaments.length,
    active: tournaments.filter((t) =>
      ["OPEN", "IN_PROGRESS"].includes(t.status)
    ).length,
    won: tournaments.filter((t) => t.position === 1).length,
    totalPrizes: activity.totalPrizesWon,
  };
};

/// Get game statistics
export const getGameStats = (address: string) => {
  const activity = getUserActivity(address);
  const games = activity.games;

  if (games.length === 0) {
    return {
      totalPlayed: 0,
      highestScore: 0,
      averageScore: 0,
      totalPlayTime: 0,
    };
  }

  const scores = games.map((g) => g.score);
  const totalPlayTime = games.reduce((sum, g) => sum + g.duration, 0);

  return {
    totalPlayed: games.length,
    highestScore: Math.max(...scores),
    averageScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    totalPlayTime,
  };
};
