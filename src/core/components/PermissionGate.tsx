import { ReactNode } from 'react';
import { usePermission } from '@core/hooks/usePermission';
import { AppPermission } from '@core/services/permission.service';

interface PermissionGateProps {
  readonly permission: AppPermission;
  readonly children: ReactNode;
  readonly fallback?: ReactNode;
}

/**
 * Composant conditionnel base sur les permissions.
 * Le contenu est ABSENT du rendu (pas cache) quand
 * l'utilisateur n'a pas la permission requise.
 */
export function PermissionGate({
  permission,
  children,
  fallback = null,
}: PermissionGateProps): ReactNode {
  const hasPermission = usePermission(permission);

  if (!hasPermission) {
    return fallback;
  }

  return children;
}
