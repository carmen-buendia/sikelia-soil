import type { Notification } from "@sikelia-soil/core";

export function countNotificationsBySeverity(
  notifications: Notification[],
) {
  return {
    critical: notifications.filter(
      (notification) => notification.severity === "critical",
    ).length,
    warning: notifications.filter(
      (notification) => notification.severity === "warning",
    ).length,
  };
}
