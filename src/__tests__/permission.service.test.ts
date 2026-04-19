import { permissionService } from '@core/services/permission.service';

describe('PermissionService', () => {
  beforeEach(() => {
    permissionService.clearAuthorities();
  });

  describe('hasPermission', () => {
    it('retourne true quand la permission est presente dans authorities', () => {
      permissionService.setAuthorities(['project:read', 'project:create']);
      expect(permissionService.hasPermission('project:read')).toBe(true);
    });

    it('retourne false quand la permission est absente de authorities', () => {
      permissionService.setAuthorities(['project:read']);
      expect(permissionService.hasPermission('project:create')).toBe(false);
    });

    it('retourne false quand aucune authority n\'est definie', () => {
      expect(permissionService.hasPermission('project:read')).toBe(false);
    });
  });

  describe('hasAllPermissions', () => {
    it('retourne true quand toutes les permissions sont presentes', () => {
      permissionService.setAuthorities([
        'project:read',
        'project:create',
        'task:read',
      ]);
      expect(
        permissionService.hasAllPermissions(['project:read', 'project:create']),
      ).toBe(true);
    });

    it('retourne false quand au moins une permission est absente', () => {
      permissionService.setAuthorities(['project:read']);
      expect(
        permissionService.hasAllPermissions(['project:read', 'project:create']),
      ).toBe(false);
    });
  });

  describe('hasAnyPermission', () => {
    it('retourne true quand au moins une permission est presente', () => {
      permissionService.setAuthorities(['project:read']);
      expect(
        permissionService.hasAnyPermission(['project:read', 'project:create']),
      ).toBe(true);
    });

    it('retourne false quand aucune permission n\'est presente', () => {
      permissionService.setAuthorities(['task:read']);
      expect(
        permissionService.hasAnyPermission(['project:read', 'project:create']),
      ).toBe(false);
    });
  });

  describe('canWrite', () => {
    it('retourne true pour admin avec permission de creation sur projet', () => {
      permissionService.setAuthorities([
        'project:read',
        'project:create',
        'task:read',
        'task:create',
      ]);
      expect(permissionService.canWrite('project')).toBe(true);
      expect(permissionService.canWrite('task')).toBe(true);
    });

    it('retourne false pour utilisateur en lecture seule', () => {
      permissionService.setAuthorities(['project:read', 'task:read']);
      expect(permissionService.canWrite('project')).toBe(false);
      expect(permissionService.canWrite('task')).toBe(false);
    });
  });

  describe('canRead', () => {
    it('retourne true quand la permission de lecture existe', () => {
      permissionService.setAuthorities(['project:read', 'dashboard:read']);
      expect(permissionService.canRead('project')).toBe(true);
      expect(permissionService.canRead('dashboard')).toBe(true);
    });

    it('retourne false quand la permission de lecture est absente', () => {
      permissionService.setAuthorities(['project:read']);
      expect(permissionService.canRead('member')).toBe(false);
    });
  });

  describe('clearAuthorities', () => {
    it('supprime toutes les permissions', () => {
      permissionService.setAuthorities(['project:read']);
      expect(permissionService.hasPermission('project:read')).toBe(true);

      permissionService.clearAuthorities();
      expect(permissionService.hasPermission('project:read')).toBe(false);
    });
  });

  describe('getAuthorities', () => {
    it('retourne la liste actuelle des authorities', () => {
      const authorities = ['project:read', 'task:read'];
      permissionService.setAuthorities(authorities);
      expect(permissionService.getAuthorities()).toEqual(authorities);
    });

    it('retourne une liste vide apres clearAuthorities', () => {
      permissionService.setAuthorities(['project:read']);
      permissionService.clearAuthorities();
      expect(permissionService.getAuthorities()).toEqual([]);
    });
  });

  describe('profil admin vs profil limite', () => {
    const adminAuthorities = [
      'project:create',
      'project:read',
      'project:update',
      'project:delete',
      'task:create',
      'task:read',
      'task:update',
      'task:delete',
      'member:read',
      'member:manage',
      'dashboard:read',
      'dashboard:stats',
    ];

    const userAuthorities = [
      'project:read',
      'task:read',
      'member:read',
      'dashboard:read',
    ];

    it('le profil admin a acces a toutes les permissions', () => {
      permissionService.setAuthorities(adminAuthorities);
      expect(permissionService.hasPermission('project:create')).toBe(true);
      expect(permissionService.hasPermission('project:delete')).toBe(true);
      expect(permissionService.hasPermission('task:create')).toBe(true);
      expect(permissionService.hasPermission('member:manage')).toBe(true);
      expect(permissionService.hasPermission('dashboard:stats')).toBe(true);
      expect(permissionService.canWrite('project')).toBe(true);
      expect(permissionService.canWrite('task')).toBe(true);
    });

    it('le profil limite n\'a que les permissions de lecture', () => {
      permissionService.setAuthorities(userAuthorities);
      expect(permissionService.hasPermission('project:read')).toBe(true);
      expect(permissionService.hasPermission('project:create')).toBe(false);
      expect(permissionService.hasPermission('project:delete')).toBe(false);
      expect(permissionService.hasPermission('task:create')).toBe(false);
      expect(permissionService.hasPermission('member:manage')).toBe(false);
      expect(permissionService.hasPermission('dashboard:stats')).toBe(false);
      expect(permissionService.canWrite('project')).toBe(false);
      expect(permissionService.canWrite('task')).toBe(false);
    });
  });
});
