import type { AdminRole } from "@/lib/types";

export type AdminPermission =
  | "view_dashboard"
  | "sync_tools"
  | "manage_topics"
  | "generate_drafts"
  | "edit_drafts"
  | "review_articles"
  | "approve_publish"
  | "manage_assets"
  | "manage_links"
  | "manage_settings"
  | "manage_users";

const ROLE_PERMISSIONS: Record<AdminRole, Set<AdminPermission>> = {
  owner: new Set([
    "view_dashboard",
    "sync_tools",
    "manage_topics",
    "generate_drafts",
    "edit_drafts",
    "review_articles",
    "approve_publish",
    "manage_assets",
    "manage_links",
    "manage_settings",
    "manage_users",
  ]),
  editor: new Set([
    "view_dashboard",
    "sync_tools",
    "manage_topics",
    "generate_drafts",
    "edit_drafts",
    "review_articles",
    "approve_publish",
    "manage_assets",
    "manage_links",
  ]),
  reviewer: new Set(["view_dashboard", "review_articles", "manage_links"]),
};

export function hasPermission(role: AdminRole, permission: AdminPermission): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}
