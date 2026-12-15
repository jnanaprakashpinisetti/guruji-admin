/**
 * Sidebar visibility helper.
 * If a user has no role profile yet, show the full development navigation.
 * This fallback is for navigation only, not data authorization.
 */
export function getVisibleNavigation(groups, user) {
  const roleValues = [
    ...(Array.isArray(user?.roles) ? user.roles : []),
    ...(user?.role ? [user.role] : []),
    ...(user?.customClaims?.role ? [user.customClaims.role] : []),
  ];
  const roles = new Set(roleValues.map((role) => String(role).toUpperCase()));
  if (roles.size === 0) return groups;

  return groups
    .map((group) => ({
      ...group,
      children: group.children.filter((item) =>
        !item.roles?.length || item.roles.some((role) => roles.has(role))
      ),
    }))
    .filter((group) =>
      group.children.length > 0 &&
      (!group.roles?.length || group.roles.some((role) => roles.has(role)))
    );
}
