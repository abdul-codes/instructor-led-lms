import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "@/auth/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, BookOpen, GraduationCap, Users, ArrowRight } from "lucide-react";
import { useCenters } from "@/hooks/useCenters";
import { useCourses } from "@/hooks/useCourses";
import { useClasses } from "@/hooks/useClasses";
import { useAllStudents } from "@/hooks/useProfiles";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { profile } = useAuth();
  const { data: centers } = useCenters();
  const { data: courses } = useCourses();
  const { data: classes } = useClasses();
  const { data: students } = useAllStudents();

  const activeClasses = classes?.filter((c) => c.status === "active").length ?? 0;
  const publishedCourses = courses?.filter((c) => c.status === "published").length ?? 0;

  const stats = [
    {
      title: "Centers",
      count: centers?.length ?? 0,
      description: "Training centers",
      icon: Building2,
      href: "/admin/centers",
      color: "text-blue-600 bg-blue-50 dark:text-blue-300 dark:bg-blue-500/10",
      ringColor: "ring-blue-100 dark:ring-blue-500/20",
    },
    {
      title: "Courses",
      count: courses?.length ?? 0,
      description: `${publishedCourses} published`,
      icon: BookOpen,
      href: "/admin/courses",
      color: "text-violet-600 bg-violet-50 dark:text-violet-300 dark:bg-violet-500/10",
      ringColor: "ring-violet-100 dark:ring-violet-500/20",
    },
    {
      title: "Classes",
      count: classes?.length ?? 0,
      description: `${activeClasses} active`,
      icon: GraduationCap,
      href: "/admin/classes",
      color: "text-emerald-600 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-500/10",
      ringColor: "ring-emerald-100 dark:ring-emerald-500/20",
    },
    {
      title: "Students",
      count: students?.length ?? 0,
      description: "Enrolled students",
      icon: Users,
      href: "/admin/users",
      color: "text-amber-600 bg-amber-50 dark:text-amber-300 dark:bg-amber-500/10",
      ringColor: "ring-amber-100 dark:ring-amber-500/20",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {profile?.fullName?.split(" ")[0] ?? "Admin"}
        </h1>
        <p className="text-sm text-muted-foreground">
          Here&apos;s an overview of your learning management system.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.title} to={stat.href}>
            <Card className="group hover:shadow-md transition-all duration-200 cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`flex size-9 items-center justify-center rounded-lg ${stat.color} ring-1 ${stat.ringColor}`}>
                  <stat.icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-3xl font-bold tracking-tight">{stat.count}</div>
                <p className="text-xs text-muted-foreground">
                  {stat.description}
                </p>
                <div className="flex items-center gap-1 text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  View all
                  <ArrowRight className="size-3" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Course Completion</span>
                <span className="text-muted-foreground">
                  {courses && courses.length > 0 ? Math.round((publishedCourses / courses.length) * 100) : 0}%
                </span>
              </div>
              <Progress value={courses && courses.length > 0 ? (publishedCourses / courses.length) * 100 : 0} />
            </div>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Active Classes</span>
                <span className="text-muted-foreground">
                  {classes && classes.length > 0 ? Math.round((activeClasses / classes.length) * 100) : 0}%
                </span>
              </div>
              <Progress value={classes && classes.length > 0 ? (activeClasses / classes.length) * 100 : 0} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Getting Started</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(centers?.length ?? 0) === 0 && (
                <Link to="/admin/centers" className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors">
                  <div className="flex size-8 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                    <Building2 className="size-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Create your first center</p>
                    <p className="text-xs text-muted-foreground">Set up a training center to get started</p>
                  </div>
                </Link>
              )}
              {(courses?.length ?? 0) === 0 && (centers?.length ?? 0) > 0 && (
                <Link to="/admin/courses" className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors">
                  <div className="flex size-8 items-center justify-center rounded-md bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
                    <BookOpen className="size-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Create your first course</p>
                    <p className="text-xs text-muted-foreground">Add a course to build your curriculum</p>
                  </div>
                </Link>
              )}
              {(centers?.length ?? 0) > 0 && (courses?.length ?? 0) > 0 && (classes?.length ?? 0) === 0 && (
                <Link to="/admin/classes" className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors">
                  <div className="flex size-8 items-center justify-center rounded-md bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
                    <GraduationCap className="size-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Create your first class</p>
                    <p className="text-xs text-muted-foreground">Schedule a class and assign an instructor</p>
                  </div>
                </Link>
              )}
              {(centers?.length ?? 0) > 0 && (courses?.length ?? 0) > 0 && (classes?.length ?? 0) > 0 && (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <GraduationCap className="size-10 text-muted-foreground/30 mb-3" />
                  <p className="text-sm text-muted-foreground">Your system is set up and running!</p>
                  <p className="text-xs text-muted-foreground mt-1">Manage your centers, courses, and classes from the sidebar.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
