import { DemoSession } from '../types';

export function getEffectiveBranchId(session: DemoSession, activeBranchId: string): string {
  if (session.userType === 'staff' && session.branchId) {
    return session.branchId;
  }
  return activeBranchId || 'ALL';
}

export function filterByBranch<T extends { branchId?: string }>(
  items: T[],
  effectiveBranchId: string
): T[] {
  if (!effectiveBranchId || effectiveBranchId === 'ALL') return items;
  return items.filter((item) => item.branchId === effectiveBranchId);
}
