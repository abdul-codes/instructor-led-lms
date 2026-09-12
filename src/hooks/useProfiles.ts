import { useQuery } from "@tanstack/react-query";
import { getProfiles, getProfilesByCenter, getInstructorsByCenter, getStudentsByCenter, getStudents } from "@/api/profiles";

export function useProfiles() {
  return useQuery({
    queryKey: ["profiles"],
    queryFn: getProfiles,
  });
}

export function useProfilesByCenter(centerId: string | undefined) {
  return useQuery({
    queryKey: ["profiles", centerId],
    queryFn: () => getProfilesByCenter(centerId!),
    enabled: !!centerId,
  });
}

export function useInstructors(centerId: string | undefined) {
  return useQuery({
    queryKey: ["profiles", "instructors", centerId],
    queryFn: () => getInstructorsByCenter(centerId!),
    enabled: !!centerId,
  });
}

export function useStudents(centerId: string | undefined) {
  return useQuery({
    queryKey: ["profiles", "students", centerId],
    queryFn: () => getStudentsByCenter(centerId!),
    enabled: !!centerId,
  });
}

export function useAllStudents() {
  return useQuery({
    queryKey: ["profiles", "students"],
    queryFn: getStudents,
  });
}
