import React, { useEffect, useState } from "react";
import { useTournament } from "../../hooks/useTournament";
import { useHedera } from "../../hooks/useHedera";
import { TournamentCard } from "./TournamentCard";
import { JoinTournamentModal } from "./JoinTournamentModal";
import { TournamentCreatedModal } from "./TournamentCreatedModal";
import { Button } from "../common/Button";
import { Modal } from "../common/Modal";
import { LoadingSpinner, Card } from "../common/index";
import toast from "react-hot-toast";
import { generateJoinCode } from "../../utils/joinCode";

/// @notice Tournament list and management component
export const TournamentList: React.FC = () => {
  const { connected } = useHedera();
  const {
    tournaments,
    loading,
    createTournament,
    enterTournament,
    fetchTournaments,
  } = useTournament();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCreatedModal, setShowCreatedModal] = useState(false);
  const [createdTournament, setCreatedTournament] = useState<{
    name: string;
    joinCode: string;
    tournamentId: string;
  } | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    entryFee: "",
    maxPlayers: "4",
  });
  const [creatingTournament, setCreatingTournament] = useState(false);
  const [joiningTournamentId, setJoiningTournamentId] = useState<string | null>(
    null
  );

  /// Load tournaments on mount
  useEffect(() => {
    fetchTournaments();
    // Refresh tournaments every 30 seconds
    const interval = setInterval(fetchTournaments, 30000);
    return () => clearInterval(interval);
  }, [fetchTournaments]);

  /// Handle form input changes
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /// Handle tournament creation
  const handleCreateTournament = async () => {
    if (!formData.name || !formData.entryFee || !formData.maxPlayers) {
      toast.error("Please fill in all fields");
      return;
    }

    if (!connected) {
      toast.error("Please connect wallet first");
      return;
    }

    setCreatingTournament(true);
    const result = await createTournament(
      formData.name,
      formData.entryFee,
      parseInt(formData.maxPlayers)
    );

    if (result.success) {
      // Get the tournament ID from the result (returned by the hook)
      const tournamentId = (result.data as string) || "0";

      console.log("Tournament creation result:", result);
      console.log("Tournament ID for join code:", tournamentId);

      const joinCode = generateJoinCode(tournamentId);

      console.log("Generated join code:", joinCode);

      // Show success modal with join code
      setCreatedTournament({
        name: formData.name,
        joinCode,
        tournamentId,
      });
      setShowCreatedModal(true);
      setShowCreateModal(false);
      setFormData({ name: "", entryFee: "", maxPlayers: "4" });
    } else {
      toast.error(result.error || "Failed to create tournament");
    }
    setCreatingTournament(false);
  };

  /// Handle tournament entry
  const handleEnterTournament = async (tournamentId: string) => {
    if (!connected) {
      toast.error("Please connect wallet first");
      return;
    }

    setJoiningTournamentId(tournamentId);
    const result = await enterTournament(tournamentId);

    if (result.success) {
      toast.success("Entered tournament successfully!");
      await fetchTournaments();
    } else {
      toast.error(result.error || "Failed to enter tournament");
    }
    setJoiningTournamentId(null);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="flex-1">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold gradient-text mb-2">
            ⚔️ Tournaments
          </h1>
          <p className="text-sm sm:text-base text-gray-400">
            Compete with other players for amazing prizes
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <Button
            onClick={() => setShowJoinModal(true)}
            disabled={!connected}
            size="lg"
            variant="secondary"
            className="w-full sm:w-auto"
          >
            🎟️ Join by Code
          </Button>
          <Button
            onClick={() => setShowCreateModal(true)}
            disabled={!connected}
            size="lg"
            className="w-full sm:w-auto"
          >
            ➕ Create Tournament
          </Button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner text="Loading tournaments..." />
        </div>
      )}

      {/* Tournaments Grid */}
      {!loading && (
        <div>
          {tournaments.length === 0 ? (
            <Card
              title="No tournaments yet"
              description="Create the first tournament or wait for others to create one"
              className="text-center py-12 sm:py-16 lg:py-20 max-w-2xl mx-auto"
            >
              <p className="text-gray-400 mb-6 text-sm sm:text-base">
                Be the first to start a tournament!
              </p>
              <Button
                onClick={() => setShowCreateModal(true)}
                disabled={!connected}
                size="lg"
                className="w-full sm:w-auto"
              >
                Create Tournament
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
              {tournaments.map((tournament) => (
                <TournamentCard
                  key={tournament.id}
                  tournament={tournament}
                  onEnter={handleEnterTournament}
                  loading={joiningTournamentId === tournament.id}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create Tournament Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Tournament"
        size="md"
        footer={
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <Button
              onClick={() => setShowCreateModal(false)}
              variant="secondary"
              disabled={creatingTournament}
              className="w-full sm:w-auto order-2 sm:order-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateTournament}
              loading={creatingTournament}
              className="w-full sm:w-auto order-1 sm:order-2"
            >
              Create
            </Button>
          </div>
        }
      >
        <div className="space-y-5 sm:space-y-6">
          {/* Tournament Name */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Tournament Name
            </label>
            <input
              type="text"
              name="name"
              placeholder="Epic Battle Royal"
              value={formData.name}
              onChange={handleInputChange}
              className="input w-full"
              maxLength={50}
            />
          </div>

          {/* Entry Fee */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Entry Fee (OFD)
            </label>
            <input
              type="number"
              name="entryFee"
              placeholder="100"
              value={formData.entryFee}
              onChange={handleInputChange}
              className="input w-full"
              min="1"
              step="10"
            />
          </div>

          {/* Max Players */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Max Players
            </label>
            <select
              name="maxPlayers"
              value={formData.maxPlayers}
              onChange={handleInputChange}
              className="input w-full"
            >
              <option value="2">2 Players</option>
              <option value="4">4 Players</option>
              <option value="8">8 Players</option>
              <option value="16">16 Players</option>
              <option value="32">32 Players</option>
            </select>
          </div>

          {/* Info */}
          <div className="bg-primary-500/10 border border-primary-500/30 rounded-lg p-4">
            <p className="text-xs sm:text-sm text-primary-300 leading-relaxed">
              💡 Entry fees are held in escrow until the tournament ends.
              Winners receive the prize pool minus a 2% platform fee.
            </p>
          </div>
        </div>
      </Modal>

      {/* Join Tournament Modal */}
      <JoinTournamentModal
        isOpen={showJoinModal}
        onClose={() => {
          setShowJoinModal(false);
          fetchTournaments(); // Refresh list after joining
        }}
      />

      {/* Tournament Created Success Modal */}
      {createdTournament && (
        <TournamentCreatedModal
          isOpen={showCreatedModal}
          onClose={() => setShowCreatedModal(false)}
          tournamentName={createdTournament.name}
          joinCode={createdTournament.joinCode}
          tournamentId={createdTournament.tournamentId}
        />
      )}
    </div>
  );
};
