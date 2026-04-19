import { useMemo } from 'react';
import { permissionService, AppPermission } from '@core/services/permission.service';
import { useAuthStore } from '@spaces/auth_space/store/auth.store';

/** Verifie une permission unique */
export function usePermission(scope: AppPermission): boolean {
  const user = useAuthStore((state) => state.user);
  return useMemo(() => permissionService.hasPermission(scope), [scope, user]);
}

/** Verifie si l'utilisateur peut ecrire dans un domaine */
export function useCanWrite(domain: 'project' | 'task'): boolean {
  const user = useAuthStore((state) => state.user);
  return useMemo(() => permissionService.canWrite(domain), [domain, user]);
}

/** Verifie si l'utilisateur peut lire un domaine */
export function useCanRead(
  domain: 'project' | 'task' | 'member' | 'dashboard',
): boolean {
  const user = useAuthStore((state) => state.user);
  return useMemo(() => permissionService.canRead(domain), [domain, user]);
}
