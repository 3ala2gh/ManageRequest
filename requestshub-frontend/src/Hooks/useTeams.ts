import { useQuery } from "@tanstack/react-query";
import { getTeams } from "../api/teams/teams.api";
import { Team } from "../Types/TeamType";

export const useTeams = () => {
  return useQuery<Team[]>({
    queryKey: ["user-teams"],
    queryFn: getTeams,
    staleTime: 90_000,
  });
};
