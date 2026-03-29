import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Score } from "../backend";
import { useActor } from "./useActor";

export function useGameScores(gameId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Score[]>({
    queryKey: ["gameScores", gameId?.toString()],
    queryFn: async () => {
      if (!actor || gameId === null) return [];
      return actor.getGameScores(gameId);
    },
    enabled: !!actor && !isFetching && gameId !== null,
    refetchOnWindowFocus: false,
  });
}

export function useSubmitScore() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      gameId,
      score,
    }: { gameId: bigint; score: bigint }) => {
      if (!actor) throw new Error("No actor available");
      return actor.submitScore(gameId, score);
    },
    onSuccess: (_, { gameId }) => {
      queryClient.invalidateQueries({
        queryKey: ["gameScores", gameId.toString()],
      });
    },
  });
}
