export const siteNavItems = [
  { label: "首页", href: "/", icon: "home" },
  { label: "云原生", href: "/cloud-native/", icon: "cloud" },
  { label: "中间件", href: "/middleware/", icon: "puzzle" },
  { label: "DevOps", href: "/devops/", icon: "workflow" },
  {
    label: "工作日志",
    href: "/worklog/ops-tools/",
    matchPrefix: "/worklog/",
    icon: "calendar",
  },
  { label: "关于我", href: "/about/", icon: "user" },
] as const;

const normalizePath = (path: string) => {
  if (path === "/") return "/";
  return path.endsWith("/") ? path : `${path}/`;
};

export const isSiteNavItemActive = (
  item: (typeof siteNavItems)[number],
  pathname: string
) => {
  const normalizedHref = normalizePath(item.href);
  const normalizedMatchPrefix = item.matchPrefix
    ? normalizePath(item.matchPrefix)
    : normalizedHref;
  const normalizedPath = normalizePath(pathname);

  if (normalizedHref === "/") return normalizedPath === "/";
  return (
    normalizedPath === normalizedHref ||
    normalizedPath.startsWith(normalizedMatchPrefix)
  );
};
