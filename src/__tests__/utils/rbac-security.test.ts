/**
 * RBAC Security Tests
 *
 * Covers: role-based permission checking, JWT lifecycle,
 * token storage, authentication guards, and access control matrix.
 *
 * Security invariants tested:
 * - Spectator cannot write to any resource
 * - Staff cannot access admin-level operations
 * - Admin has full access
 * - Unauthenticated users are blocked
 * - Expired tokens are rejected
 */

import { hasPermission, hasAnyPermission, getRolePermissions } from "@/utils/rbac";
import {
  createMockJwt,
  decodeJwt,
  login,
  logout,
  getCurrentUser,
  authenticateAs,
} from "@/utils/auth";
import {
  sanitizeHtml,
  sanitizeInput,
  validateTextInput,
  sanitizeEmail,
  isSafeUrl,
} from "@/utils/security";

describe("RBAC Permissions", () => {
  describe("admin role", () => {
    it("should have read access to all resources", () => {
      const resources = ["dashboard", "tournament", "logistics", "security", "staff", "settings"];
      resources.forEach((r) => {
        expect(hasPermission("admin", r, "read")).toBe(true);
      });
    });

    it("should have write access to operational resources", () => {
      const writeResources = ["tournament", "logistics", "security", "staff"];
      writeResources.forEach((r) => {
        expect(hasPermission("admin", r, "write")).toBe(true);
      });
    });

    it("should have admin access to sensitive resources", () => {
      expect(hasPermission("admin", "tournament", "admin")).toBe(true);
      expect(hasPermission("admin", "security", "admin")).toBe(true);
      expect(hasPermission("admin", "staff", "admin")).toBe(true);
    });
  });

  describe("staff role", () => {
    it("should have read access", () => {
      expect(hasPermission("staff", "dashboard", "read")).toBe(true);
      expect(hasPermission("staff", "tournament", "read")).toBe(true);
    });

    it("should have write access to operational resources", () => {
      expect(hasPermission("staff", "tournament", "write")).toBe(true);
      expect(hasPermission("staff", "logistics", "write")).toBe(true);
      expect(hasPermission("staff", "security", "write")).toBe(true);
    });

    it("should NOT have admin access", () => {
      expect(hasPermission("staff", "tournament", "admin")).toBe(false);
      expect(hasPermission("staff", "security", "admin")).toBe(false);
      expect(hasPermission("staff", "staff", "admin")).toBe(false);
    });

    it("should NOT have access to settings", () => {
      expect(hasPermission("staff", "settings", "read")).toBe(false);
      expect(hasPermission("staff", "settings", "write")).toBe(false);
    });
  });

  describe("spectator role", () => {
    it("should have read access to dashboard", () => {
      expect(hasPermission("spectator", "dashboard", "read")).toBe(true);
    });

    it("should have read access to tournament", () => {
      expect(hasPermission("spectator", "tournament", "read")).toBe(true);
    });

    it("should have read access to logistics", () => {
      expect(hasPermission("spectator", "logistics", "read")).toBe(true);
    });

    it("should NOT have write access to anything", () => {
      expect(hasPermission("spectator", "dashboard", "write")).toBe(false);
      expect(hasPermission("spectator", "tournament", "write")).toBe(false);
      expect(hasPermission("spectator", "logistics", "write")).toBe(false);
      expect(hasPermission("spectator", "security", "write")).toBe(false);
      expect(hasPermission("spectator", "staff", "write")).toBe(false);
    });

    it("should NOT have access to security module", () => {
      expect(hasPermission("spectator", "security", "read")).toBe(false);
    });

    it("should NOT have access to staff module", () => {
      expect(hasPermission("spectator", "staff", "read")).toBe(false);
    });

    it("should NOT have access to settings", () => {
      expect(hasPermission("spectator", "settings", "read")).toBe(false);
    });
  });

  describe("hasAnyPermission", () => {
    it("should return true if role has any permission on resource", () => {
      expect(hasAnyPermission("admin", "tournament")).toBe(true);
      expect(hasAnyPermission("staff", "tournament")).toBe(true);
      expect(hasAnyPermission("spectator", "tournament")).toBe(true);
    });

    it("should return false if role has no permissions on resource", () => {
      expect(hasAnyPermission("spectator", "security")).toBe(false);
    });
  });

  describe("getRolePermissions", () => {
    it("should return permissions array for each role", () => {
      expect(getRolePermissions("admin").length).toBeGreaterThan(0);
      expect(getRolePermissions("staff").length).toBeGreaterThan(0);
      expect(getRolePermissions("spectator").length).toBeGreaterThan(0);
    });

    it("admin should have more permissions than staff", () => {
      expect(getRolePermissions("admin").length).toBeGreaterThan(
        getRolePermissions("staff").length
      );
    });

    it("staff should have more permissions than spectator", () => {
      expect(getRolePermissions("staff").length).toBeGreaterThan(
        getRolePermissions("spectator").length
      );
    });
  });
});

describe("JWT Authentication", () => {
  describe("createMockJwt", () => {
    it("should create a base64-encoded token", () => {
      const user = authenticateAs("admin");
      const token = createMockJwt(user);

      expect(typeof token).toBe("string");
      expect(token.length).toBeGreaterThan(0);
    });
  });

  describe("decodeJwt", () => {
    it("should decode a valid token", () => {
      const user = authenticateAs("admin");
      const token = createMockJwt(user);
      const payload = decodeJwt(token);

      expect(payload).not.toBeNull();
      expect(payload?.sub).toBe(user.id);
      expect(payload?.role).toBe("admin");
    });

    it("should return null for invalid token", () => {
      const payload = decodeJwt("invalid.token.here");
      expect(payload).toBeNull();
    });

    it("should return null for expired token", () => {
      const expiredPayload = {
        sub: "u1",
        name: "Test",
        role: "admin",
        iat: Math.floor(Date.now() / 1000) - 7200,
        exp: Math.floor(Date.now() / 1000) - 3600,
      };
      const token = btoa(JSON.stringify(expiredPayload));
      const payload = decodeJwt(token);

      expect(payload).toBeNull();
    });
  });

  describe("login/logout lifecycle", () => {
    beforeEach(() => {
      logout();
    });

    it("should login and return user", () => {
      const user = login("admin");
      expect(user.role).toBe("admin");
      expect(user.name).toBe("Admin User");
    });

    it("should persist token after login", () => {
      login("staff");
      const user = getCurrentUser();
      expect(user).not.toBeNull();
      expect(user?.role).toBe("staff");
    });

    it("should clear token after logout", () => {
      login("admin");
      logout();
      const user = getCurrentUser();
      expect(user).toBeNull();
    });
  });
});

describe("Input Sanitization (XSS Prevention)", () => {
  describe("sanitizeHtml", () => {
    it("should escape HTML special characters", () => {
      expect(sanitizeHtml("<script>alert('xss')</script>")).toBe(
        "&lt;script&gt;alert(&#x27;xss&#x27;)&lt;&#x2F;script&gt;"
      );
    });

    it("should escape ampersands", () => {
      expect(sanitizeHtml("a & b")).toBe("a &amp; b");
    });

    it("should escape quotes", () => {
      expect(sanitizeHtml('"hello"')).toBe("&quot;hello&quot;");
    });
  });

  describe("sanitizeInput", () => {
    it("should remove script tags", () => {
      const result = sanitizeInput("<script>alert('xss')</script>Hello");
      expect(result).not.toContain("<script>");
    });

    it("should remove on* event handlers", () => {
      const result = sanitizeInput('test onload="alert(1)"');
      expect(result).not.toContain("onload");
    });

    it("should remove javascript: protocol", () => {
      const result = sanitizeInput("javascript:alert(1)");
      expect(result).not.toContain("javascript:");
    });

    it("should remove data:text/html", () => {
      const result = sanitizeInput("data:text/html,<script>alert(1)</script>");
      expect(result).not.toContain("data:text/html");
    });

    it("should trim whitespace", () => {
      expect(sanitizeInput("  hello  ")).toBe("hello");
    });

    it("should handle clean input unchanged", () => {
      expect(sanitizeInput("Normal text")).toBe("Normal text");
    });
  });

  describe("validateTextInput", () => {
    it("should reject empty input below minLength", () => {
      const result = validateTextInput("ab", { minLength: 5, fieldName: "Test" });
      expect(result.valid).toBe(false);
      expect(result.error).toContain("at least 5");
    });

    it("should reject input exceeding maxLength", () => {
      const longInput = "a".repeat(101);
      const result = validateTextInput(longInput, { maxLength: 100, fieldName: "Test" });
      expect(result.valid).toBe(false);
      expect(result.error).toContain("no more than 100");
    });

    it("should reject input with dangerous patterns", () => {
      const result = validateTextInput("<script>alert(1)</script>", { fieldName: "Test" });
      expect(result.valid).toBe(false);
      expect(result.error).toContain("disallowed content");
    });

    it("should accept valid input", () => {
      const result = validateTextInput("Hello World", { minLength: 3, maxLength: 50 });
      expect(result.valid).toBe(true);
      expect(result.error).toBeNull();
    });
  });

  describe("sanitizeEmail", () => {
    it("should lowercase and strip invalid characters", () => {
      expect(sanitizeEmail("USER@Example.COM")).toBe("user@example.com");
    });

    it("should remove spaces and special chars", () => {
      expect(sanitizeEmail("user name@test.com")).toBe("username@test.com");
    });
  });

  describe("isSafeUrl", () => {
    it("should accept http URLs", () => {
      expect(isSafeUrl("http://example.com")).toBe(true);
    });

    it("should accept https URLs", () => {
      expect(isSafeUrl("https://example.com/path?q=1")).toBe(true);
    });

    it("should reject javascript: URLs", () => {
      expect(isSafeUrl("javascript:alert(1)")).toBe(false);
    });

    it("should reject data: URLs", () => {
      expect(isSafeUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    });

    it("should reject vbscript: URLs", () => {
      expect(isSafeUrl("vbscript:MsgBox(1)")).toBe(false);
    });
  });
});
