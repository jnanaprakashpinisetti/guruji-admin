/**
 * Navigation visibility is a convenience only. Route and database access are
 * checked separately. Unknown/missing roles fail closed.
 */
export function getVisibleNavigation(groups, user) {
  const role = String(user?.role || "").toUpperCase();
  if (!role) return [];
  return groups
    .map((group) => ({
      ...group,
      children: (group.children || []).filter((item) =>
        !item.roles?.length || item.roles.includes(role)
      ),
    }))
    .filter((group) =>
      group.children.length > 0 &&
      (!group.roles?.length || group.roles.includes(role))
    );
}
