export type ClubRole =
  | 'president'
  | 'vice_president'
  | 'treasurer'
  | 'tech_head'
  | 'pr_head'
  | 'management_head'
  | 'department_member';

export type MembershipStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface Department {
  id: string;
  slug: string;
  name: string;
  description: string | null;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  student_id: string | null;
  phone: string | null;
  primary_sport: string | null;
  department_id: string | null;
  role: ClubRole;
  membership_status: MembershipStatus;
  created_at: string;
  updated_at: string;
}

export interface MembershipApplication {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  student_id: string;
  primary_sport: string;
  experience_level: string;
  preferred_department_id: string | null;
  statement: string | null;
  status: ApplicationStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_notes: string | null;
  created_at: string;
}

export interface PortalTask {
  id: string;
  department_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  assigned_to: string | null;
  created_by: string;
  due_date: string | null;
  created_at: string;
}

export interface PortalAnnouncement {
  id: string;
  title: string;
  body: string;
  department_id: string | null;
  author_id: string;
  pinned: boolean;
  created_at: string;
}

export const ROLE_LABELS: Record<ClubRole, string> = {
  president: 'President',
  vice_president: 'Vice President',
  treasurer: 'Treasurer',
  tech_head: 'Tech Head',
  pr_head: 'PR Head',
  management_head: 'Management Head',
  department_member: 'Department Member',
};

export const EXECUTIVE_ROLES: ClubRole[] = [
  'vice_president',
  'treasurer',
  'tech_head',
  'pr_head',
  'management_head',
];

export const APPLICATION_VIEWER_ROLES: ClubRole[] = [
  'president',
  'vice_president',
  'tech_head',
  'management_head',
];

export const APPLICATION_REVIEWER_ROLES: ClubRole[] = ['president', 'vice_president'];

export function canViewApplications(profile: UserProfile | null): boolean {
  if (!profile || profile.membership_status !== 'approved') return false;
  return APPLICATION_VIEWER_ROLES.includes(profile.role);
}

export function canReviewApplications(profile: UserProfile | null): boolean {
  if (!profile || profile.membership_status !== 'approved') return false;
  return APPLICATION_REVIEWER_ROLES.includes(profile.role);
}

export function isPresident(profile: UserProfile | null): boolean {
  return Boolean(profile && profile.membership_status === 'approved' && profile.role === 'president');
}
