export type LevelReadiness = {
  name: string;
  required: number;
  ready: boolean;
  label: string;
};

export type ThemeRecord = {
  id: number;
  name: string;
  slug: string;
  description: string;
  status: string;
  status_label: string;
  card_count: number;
  active_complete_count: number;
  levels: LevelReadiness[];
  created_at: string;
  updated_at: string;
};

export type ThemeOption = {
  id: number;
  name: string;
  slug: string;
  status: string;
  status_label: string;
};

export type CardRecord = {
  id: number;
  name: string;
  description: string;
  is_active: boolean;
  is_complete: boolean;
  status_label: string;
  completeness_label: string;
  pixel_image_url: string;
  real_image_url: string;
  theme: ThemeOption;
  created_at: string;
  updated_at: string;
};

export type Permissions = {
  view_theme: boolean;
  add_theme: boolean;
  change_theme: boolean;
  delete_theme: boolean;
  view_cardimage: boolean;
  add_cardimage: boolean;
  change_cardimage: boolean;
  delete_cardimage: boolean;
};

export type SharedProps = {
  auth: {
    user: { username: string } | null;
    permissions: Permissions;
  };
};

export type Option = {
  value: string;
  label: string;
};

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function errorText(
  errors: Record<string, string | string[] | undefined> | undefined,
  key: string,
) {
  const value = errors?.[key];
  if (!value) return "";
  return Array.isArray(value) ? value[0] : value;
}
