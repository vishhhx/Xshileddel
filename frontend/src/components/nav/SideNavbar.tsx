"use client";

import React, { useState, type ElementType, useEffect } from "react";
import {
  IoChevronDown,
  IoChevronBack,
  IoChevronForward,
  IoTimeOutline,
  IoBarChartOutline,
  IoLinkOutline,
  IoMailOutline,
  IoDesktopOutline,
  IoShieldCheckmarkOutline,
  IoHardwareChipOutline,
  IoCogOutline,
  IoGitNetworkOutline,
  IoNotificationsOutline,
  IoSettingsOutline,
} from "react-icons/io5";
import { MdOutlineDashboard } from "react-icons/md";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNavigate, useLocation } from "react-router-dom";
import { LogOut, UserRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { removeUser } from "@/store/slices/authSlice";
import { AuthServices } from "@/services";

interface NavItemData {
  name: string;
  icon: ElementType;
  href: string;
}

interface NavSectionData {
  section: string;
  items: NavItemData[];
}

interface CollapsedProps {
  collapsed: boolean;
}

interface NavItemProps extends CollapsedProps {
  item: NavItemData;
  isActive: boolean;
  onClick: () => void;
}

interface NavSectionProps extends CollapsedProps {
  section: string;
  items: NavItemData[];
  activeItem: string;
  setActiveItem: (href: string) => void;
}

const navItems: NavSectionData[] = [
  {
    section: "Overview",
    items: [
      { name: "Dashboard", icon: MdOutlineDashboard, href: "/dashboard" },
      { name: "History", icon: IoTimeOutline, href: "/history" },
      { name: "Reports", icon: IoBarChartOutline, href: "/reports" },
    ],
  },
  {
    section: "Security Tools",
    items: [
      {
        name: "Product Link Scanner",
        icon: IoLinkOutline,
        href: "/secure/product-analyzer",
      },
      {
        name: "Email Analyzer",
        icon: IoMailOutline,
        href: "/secure/email-analyzer",
      },
      {
        name: "Banner/Ad Monitor",
        icon: IoDesktopOutline,
        href: "/secure/banner",
      },
      {
        name: "Safe Vault",
        icon: IoShieldCheckmarkOutline,
        href: "/safe-vault",
      },
    ],
  },
  {
    section: "Advanced",
    items: [
      {
        name: "Threat Intelligence",
        icon: IoHardwareChipOutline,
        href: "/threat-intelligence",
      },
      { name: "Model Settings", icon: IoCogOutline, href: "/model-settings" },
      { name: "Connect", icon: IoGitNetworkOutline, href: "/secure/connect" },
    ],
  },
  {
    section: "Account",
    items: [
      {
        name: "Notifications",
        icon: IoNotificationsOutline,
        href: "/notifications",
      },
      { name: "Settings", icon: IoSettingsOutline, href: "/settings" },
    ],
  },
];

const Logo: React.FC<CollapsedProps> = ({ collapsed }) => (
  <div
    className={cn(
      "flex items-center gap-2 p-4 border-b",
      collapsed ? "justify-center" : ""
    )}
  >
    {!collapsed && (
      <span className="text-lg font-semibold tracking-tight text-foreground">
        XShield
      </span>
    )}
  </div>
);

const UserButtonPlaceholder: React.FC<CollapsedProps> = ({ collapsed }) => {
  const user = useAppSelector((state) => state.auth.authData);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const initials = user?.name?.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "U";
  const signOut = async () => {
    try {
      await AuthServices.logout();
    } finally {
      dispatch(removeUser());
      navigate("/login");
    }
  };
  return (
    <div
      className={cn(
        "flex items-center p-3 border-t",
        collapsed ? "justify-center" : "justify-start"
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <Avatar className="size-10 border">
          <AvatarImage src={user?.avatarUrl} alt={user?.name || "User profile"} />
          <AvatarFallback><UserRound className="size-5" aria-hidden="true" />{initials}</AvatarFallback>
        </Avatar>
        {!collapsed && (
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="text-sm font-medium text-foreground">
              {user?.name || "Profile"}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user?.email}
            </p>
          </div>
        )}
        <button onClick={signOut} aria-label="Sign out" title="Sign out" className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  );
};

const NavItem: React.FC<NavItemProps> = ({
  item,
  isActive,
  onClick,
  collapsed,
}) => {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center w-full rounded-md text-sm font-medium transition-colors",
        collapsed ? "justify-center px-2 py-3" : "px-4 py-2.5 text-left",
        isActive
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <Icon className={cn("h-5 w-5", !collapsed && "mr-3")} />
      {!collapsed && <span>{item.name}</span>}
    </button>
  );
};

const NavSection: React.FC<NavSectionProps> = ({
  section,
  items,
  activeItem,
  setActiveItem,
  collapsed,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(true);

  return (
    <div className="space-y-1">
      {!collapsed && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-between w-full px-4 py-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase"
        >
          {section}
          <IoChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              isOpen && "rotate-180"
            )}
          />
        </button>
      )}
      {(isOpen || collapsed) && (
        <div className={cn("mt-1 space-y-1", collapsed ? "px-2" : "px-2")}>
          {items.map((item) => (
            <NavItem
              key={item.name}
              item={item}
              isActive={activeItem === item.href}
              onClick={() => setActiveItem(item.href)}
              collapsed={collapsed}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeItem, setActiveItem] = useState<string>(location.pathname);
  const [collapsed, setCollapsed] = useState<boolean>(false);

  useEffect(() => {
    setActiveItem(location.pathname);
  }, [location.pathname]);

  const handleNavigate = (href: string) => {
    navigate(href);
    setActiveItem(href);
  };

  return (
    <aside
      className={cn(
        "flex flex-col border-r bg-background text-foreground transition-all duration-300 ease-in-out h-screen",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="relative flex items-center justify-between">
        <Logo collapsed={collapsed} />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-1/2 -translate-y-1/2 bg-background border rounded-full p-1.5 shadow-sm hover:bg-muted transition-colors"
        >
          {collapsed ? (
            <IoChevronForward className="h-4 w-4" />
          ) : (
            <IoChevronBack className="h-4 w-4" />
          )}
        </button>
      </div>

      <ScrollArea className="flex-1 py-4 space-y-4">
        {navItems.map((section) => (
          <NavSection
            key={section.section}
            section={section.section}
            items={section.items}
            activeItem={activeItem}
            setActiveItem={handleNavigate}
            collapsed={collapsed}
          />
        ))}
      </ScrollArea>

      <UserButtonPlaceholder collapsed={collapsed} />
    </aside>
  );
}
