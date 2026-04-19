import { MemberContract, MemberFilters, PaginatedResponse } from '@core/contracts';

/** Interface abstraite du depot de membres */
export interface MemberRepository {
  getAll(filters?: MemberFilters): Promise<PaginatedResponse<MemberContract>>;
  getById(id: string): Promise<MemberContract>;
}
