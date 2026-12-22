import { describe, expect, it } from "vitest";
import { getNotificationBadgeText } from "./notification.utils";

describe("getNotificationBadgeText", () => {
  it("shows counts through nine and caps larger counts", () => {
    expect(getNotificationBadgeText(0)).toBe("0");
    expect(getNotificationBadgeText(9)).toBe("9");
    expect(getNotificationBadgeText(10)).toBe("9+");
  });
});
