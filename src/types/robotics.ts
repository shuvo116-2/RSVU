export interface SiteSettings {
  societyName: string;
  institution: string;
  location: string;
  heroTagline: string;
  heroSubtitle: string;
  aboutHeading: string;
  aboutUs: string;
  mission: string;
  vision: string;
  whatWeDo: string;
  communityStatement: string;
  officialEmail: string;
  campusAddress: string;
  officeHours: string;
  socialLinks: {
    facebook: string;
    linkedin: string;
    youtube: string;
    github: string;
  };
}

export interface TechDomain {
  id: string;
  index: string;
  name: string;
  division: string;
  description: string;
  technologies: string[];
  focusArea: string;
  stationFocus: 'arm' | 'humanoid' | 'rover' | 'workbench';
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  coverImage: string;
  galleryImages: string[];
  technologies: string[];
  teamMembers: string[];
  status: string;
  githubUrl: string;
  demoUrl: string;
  isPublished: boolean;
  isExampleTemplate?: boolean;
  displayOrder: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  eventName: string;
  date: string;
  category: string;
  awardDetails: string;
  description: string;
  photoUrl: string;
  certificateUrl: string;
  participatingMembers: string[];
  isPublished: boolean;
  isPlaceholder?: boolean;
  displayOrder: number;
}

export interface EventItem {
  id: string;
  title: string;
  eventType: string;
  status: 'Upcoming' | 'Open' | 'Completed' | 'Draft';
  date: string;
  time: string;
  location: string;
  description: string;
  coverImage: string;
  galleryImages: string[];
  registrationUrl: string;
  capacity: number;
  registeredCount: number;
  isPublished: boolean;
  isTemplate?: boolean;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  eventTitle: string;
  fullName: string;
  studentId: string;
  department: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface CommitteeSession {
  id: string;
  yearLabel: string;
  title: string;
  isCurrent: boolean;
  displayOrder: number;
}

export interface CommitteeMember {
  id: string;
  sessionId: string;
  fullName: string;
  designation: string;
  department: string;
  bio: string;
  photoUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
  officialEmail: string;
  isFeaturedLead: boolean;
  isCurrent: boolean;
  isPublished: boolean;
  isPlaceholder?: boolean;
  displayOrder: number;
}

export interface MentorItem {
  id: string;
  fullName: string;
  officialDesignation: string;
  department: string;
  institution: string;
  mentorRole: string;
  bio: string;
  expertise: string[];
  academicBackground: string;
  photoUrl: string;
  linkedinUrl: string;
  officialEmail: string;
  isPublished: boolean;
  isPlaceholder?: boolean;
  displayOrder: number;
}

export interface GeneralMember {
  id: string;
  fullName: string;
  department: string;
  membershipCategory: string;
  areasOfInterest: string[];
  photoUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  approvedForPublic: boolean;
  isPlaceholder?: boolean;
  displayOrder: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  caption: string;
  imageUrl: string;
  capturedAt: string;
  isPublished: boolean;
  displayOrder: number;
}

export interface MembershipApplication {
  id: string;
  fullName: string;
  studentId: string;
  department: string;
  email: string;
  phone: string;
  academicTerm: string;
  areasOfInterest: string[];
  previousExperience: string;
  motivation: string;
  consentAccepted: boolean;
  status: 'Pending' | 'Under Review' | 'Approved' | 'Archived';
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  status: 'Unread' | 'Reviewed';
  createdAt: string;
}

export interface PublicBootstrapPayload {
  backendMode: 'local-express' | 'supabase-configured';
  settings: SiteSettings;
  domains: TechDomain[];
  projects: ProjectItem[];
  achievements: AchievementItem[];
  events: EventItem[];
  committeeSessions: CommitteeSession[];
  committeeMembers: CommitteeMember[];
  mentors: MentorItem[];
  members: GeneralMember[];
  gallery: GalleryItem[];
}

export interface AdminBootstrapPayload extends PublicBootstrapPayload {
  applications: MembershipApplication[];
  contactMessages: ContactMessage[];
  eventRegistrations: EventRegistration[];
}
