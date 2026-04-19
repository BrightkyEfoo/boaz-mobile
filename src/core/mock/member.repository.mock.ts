import { MemberRepository } from '@core/repositories/member.repository';
import { MemberContract, MemberFilters, PaginatedResponse } from '@core/contracts';
import { cacheService } from '@core/services/cache.service';
import { networkService } from '@core/services/network.service';
import { MOCK_MEMBERS } from './mock-data';

const CACHE_KEY_MEMBERS = 'cache_members';
const DELAY_MS = 500;

/**
 * Implementation mock du depot de membres.
 * Simule les delais reseau et gere le cache hors-ligne.
 */
export class MockMemberRepository implements MemberRepository {
  async getAll(
    filters?: MemberFilters,
  ): Promise<PaginatedResponse<MemberContract>> {
    if (!networkService.isConnected()) {
      const cached = cacheService.get<MemberContract[]>(CACHE_KEY_MEMBERS);
      if (cached) {
        const filteredItems = this.applyFilters(cached.data, filters);
        return {
          items: filteredItems,
          total: filteredItems.length,
          page: 1,
          pageSize: 20,
        };
      }
      throw new Error('Aucune donnee disponible hors-ligne');
    }

    await new Promise((resolve) => setTimeout(resolve, DELAY_MS));

    cacheService.set(CACHE_KEY_MEMBERS, MOCK_MEMBERS);

    const filteredItems = this.applyFilters(MOCK_MEMBERS, filters);
    return {
      items: filteredItems,
      total: filteredItems.length,
      page: 1,
      pageSize: 20,
    };
  }

  async getById(id: string): Promise<MemberContract> {
    if (!networkService.isConnected()) {
      const cached = cacheService.get<MemberContract[]>(CACHE_KEY_MEMBERS);
      const found = cached?.data.find((member) => member.id === id);
      if (found) return found;
      throw new Error('Membre non disponible hors-ligne');
    }

    await new Promise((resolve) => setTimeout(resolve, 400));
    const found = MOCK_MEMBERS.find((member) => member.id === id);
    if (!found) throw new Error('Membre introuvable');
    return found;
  }

  private applyFilters(
    members: MemberContract[],
    filters?: MemberFilters,
  ): MemberContract[] {
    if (!filters) return members;

    let result = [...members];

    if (filters.department) {
      result = result.filter(
        (member) => member.department === filters.department,
      );
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        (member) =>
          member.displayName.toLowerCase().includes(searchLower) ||
          member.email.toLowerCase().includes(searchLower),
      );
    }

    return result;
  }
}

export const memberRepository = new MockMemberRepository();
