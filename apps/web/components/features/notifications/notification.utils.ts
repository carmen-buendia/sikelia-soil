export function getNotificationBadgeText(unreadCount: number): string {
  return unreadCount > 9 ? "9+" : String(unreadCount);
}
