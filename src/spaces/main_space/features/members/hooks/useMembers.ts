import { useQuery } from '@tanstack/react-query';
import { MemberContract, MemberFilters, PaginatedResponse } from '@core/contracts';
import { memberRepository } from '@core/mock/member.repository.mock';

/** Recupere la liste des membres avec filtres optionnels */
export function useMembers(filters?: MemberFilters) {
  return useQuery<PaginatedResponse<MemberContract>>({
    queryKey: ['members', filters],
    queryFn: () => memberRepository.getAll(filters),
    staleTime: 5 * 60 * 1000,
  });
}

/** Recupere un membre par son identifiant */
export function useMemberById(memberId: string) {
  return useQuery<MemberContract>({
    queryKey: ['members', memberId],
    queryFn: () => memberRepository.getById(memberId),
    enabled: !!memberId,
  });
}
