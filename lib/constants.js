export const PRIORITIES = ["High", "Medium", "Low"];
export const PRIORITY_FILTERS = ["all", ...PRIORITIES];
export const STATUS_FILTERS = ["all", "active", "completed"];
export const SORT_OPTIONS = ["newest", "oldest", "priority"];

export const LIMITS = {
  title: 120,
  description: 600,
  search: 80,
};

export const PRIORITY_META = {
  High: {
    label: "High",
    badgeClass: "border-high/25 bg-high/10 text-high",
    dotClass: "bg-high",
    chipActiveClass: "border-high/50 bg-high/10 text-high",
    barClass: "bg-high",
  },
  Medium: {
    label: "Medium",
    badgeClass: "border-medium/25 bg-medium/10 text-medium",
    dotClass: "bg-medium",
    chipActiveClass: "border-medium/50 bg-medium/10 text-medium",
    barClass: "bg-medium",
  },
  Low: {
    label: "Low",
    badgeClass: "border-low/25 bg-low/10 text-low",
    dotClass: "bg-low",
    chipActiveClass: "border-low/50 bg-low/10 text-low",
    barClass: "bg-low",
  },
};

export const EMPTY_STATS = {
  total: 0,
  active: 0,
  completed: 0,
  highPriority: 0,
  completionRate: 0,
  priorities: { High: 0, Medium: 0, Low: 0 },
};
