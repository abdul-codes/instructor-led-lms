import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/auth/useAuth";
import { useTheme } from "@/components/shared/ThemeProvider";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Building2,
  BookOpen,
  GraduationCap,
  LogOut,
  ChevronUp,
  LayoutDashboard,
  Users,
  UserPlus,
  Inbox,
  Sun,
  Moon,
  Monitor,
  Settings,
} from "lucide-react";

const adminNav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/centers", label: "Centers", icon: Building2 },
  { to: "/admin/courses", label: "Courses", icon: BookOpen },
  { to: "/admin/classes", label: "Classes", icon: GraduationCap },
  { to: "/admin/enrollments", label: "Enrollments", icon: UserPlus },
  { to: "/admin/enrollment-requests", label: "Requests", icon: Inbox },
  { to: "/admin/users", label: "Users", icon: Users },
];

const instructorNav = [
  { to: "/instructor", label: "My Classes", icon: GraduationCap },
  { to: "/instructor/courses", label: "Courses", icon: BookOpen },
];

const studentNav = [
  { to: "/student", label: "My Classes", icon: GraduationCap },
  { to: "/student/courses", label: "Courses", icon: BookOpen },
];

function getNavItems(role: string) {
  switch (role) {
    case "admin":
      return adminNav;
    case "instructor":
      return instructorNav;
    case "student":
      return studentNav;
    default:
      return [];
  }
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<button aria-label="Change theme" className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" />}>
        {resolvedTheme === "dark" ? <Moon className="size-4" /> : <Sun className="size-4" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          <Sun className="size-4" />
          <span>Light</span>
          {theme === "light" && <span className="ml-auto text-xs">✓</span>}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          <Moon className="size-4" />
          <span>Dark</span>
          {theme === "dark" && <span className="ml-auto text-xs">✓</span>}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          <Monitor className="size-4" />
          <span>System</span>
          {theme === "system" && <span className="ml-auto text-xs">✓</span>}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = getNavItems(profile?.role ?? "");

  async function handleLogout() {
    await logout();
    navigate({ to: "/login" });
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2 px-2 py-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="size-4" />
            </div>
            <span className="text-lg font-bold">Lectern</span>
          </div>
        </SidebarHeader>
        <SidebarSeparator />
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                    render={
                      <Link
                        to={item.to}
                        activeOptions={{ exact: item.to === "/admin" || item.to === "/instructor" || item.to === "/student" }}
                        activeProps={{ "data-active": true }}
                      />
                    }
                  >
                    <item.icon className="size-4" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger render={<SidebarMenuButton />}>
                    <Avatar className="size-6">
                      <AvatarFallback className="text-xs">
                        {profile ? getInitials(profile.fullName) : "?"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="truncate">{profile?.fullName ?? "User"}</span>
                    <ChevronUp className="ml-auto size-4" />
                  </DropdownMenuTrigger>
                <DropdownMenuContent side="top" className="w-[--radix-dropdown-menu-trigger-width]">
                  <div className="px-2 py-1.5">
                    <p className="truncate text-sm font-medium">{profile?.fullName}</p>
                    <p className="truncate text-xs text-muted-foreground">{profile?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<Link to="/settings" />}>
                    <Settings className="size-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="size-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 sm:px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <div className="text-xs sm:text-sm text-muted-foreground truncate">
            {profile?.role === "admin" ? "Admin Portal" : profile?.role === "instructor" ? "Instructor Portal" : "Student Portal"}
          </div>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
