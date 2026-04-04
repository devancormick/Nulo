export type PlanInterval = 'weekly' | 'biweekly' | 'monthly';

export function intervalToDays(interval: PlanInterval): number {
  if (interval === 'weekly') return 7;
  if (interval === 'biweekly') return 14;
  return 30;
}

export function calculateNextDelivery(interval: PlanInterval, fromDate: Date = new Date()): Date {
  const days = intervalToDays(interval);
  const next = new Date(fromDate);
  next.setDate(next.getDate() + days);
  return next;
}

export function formatInterval(interval: PlanInterval): string {
  if (interval === 'weekly') return 'Every week';
  if (interval === 'biweekly') return 'Every 2 weeks';
  return 'Monthly';
}

export function nextDeliveryDateString(interval: PlanInterval, fromDate: Date = new Date()): string {
  return calculateNextDelivery(interval, fromDate).toISOString().split('T')[0];
}

export function getUpcomingDeliveries(interval: PlanInterval, nextDelivery: string, count = 3): Date[] {
  const dates: Date[] = [];
  let current = new Date(nextDelivery);
  for (let i = 0; i < count; i++) {
    dates.push(new Date(current));
    current = calculateNextDelivery(interval, current);
  }
  return dates;
}
