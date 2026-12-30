/**
 * Mawadda (مَوَدَّة) Domain Models
 * Clean TypeScript interfaces designed to map 1:1 to Supabase PostgreSQL tables
 * and Flutter Dart models (freezed / json_serializable).
 */

export type Locale = 'ar' | 'en';
export type ThemeMode = 'light' | 'dark';
export type Gender = 'male' | 'female';
export type MaritalStatus = 'single' | 'divorced' | 'widowed';
export type EducationLevel = 'high_school' | 'diploma' | 'bachelor' | 'master' | 'phd';
export type AccountStatus = 'verified' | 'pending' | 'rejected' | 'banned';
export type UserRole = 'user' | 'admin';
export type MainTab = 'discover' | 'activity' | 'chats' | 'notifications' | 'profile';
export type ActivitySegment = 'liked_me' | 'matches' | 'favorites' | 'visits';

export interface ProfilePrompt {
  id: string;
  questionAr: string;
  questionEn: string;
  answerAr: string;
  answerEn: string;
}

export interface UserProfile {
  id: string;
  fullNameAr: string;
  fullNameEn: string;
  displayInitials: string;
  age: number;
  gender: Gender;
  cityAr: string;
  cityEn: string;
  professionAr: string;
  professionEn: string;
  maritalStatus: MaritalStatus;
  education: EducationLevel;
  bioAr: string;
  bioEn: string;
  marriageTimelineAr: string;
  marriageTimelineEn: string;
  heightCm?: number;
  avatarUrl?: string;
  avatarTone: string;
  photoBlurred: boolean;
  accountStatus: AccountStatus;
  joinedAt: string;
  prompts: ProfilePrompt[];
}

export interface ChatMessage {
  id: string;
  matchId: string;
  senderId: string;
  text: string;
  timestamp: string;
  isRead?: boolean;
  isSystem?: boolean;
}

export interface ChatMatch {
  id: string;
  userIds: [string, string];
  partnerId: string;
  matchedAt: string;
  lastMessagePreview: string;
  lastMessageAt: string;
  unreadCount: number;
  isBlocked?: boolean;
}

export interface ProfileVisit {
  id: string;
  visitorId: string;
  visitedId: string;
  visitedAtAr: string;
  visitedAtEn: string;
}

export type NotificationType = 'match' | 'like' | 'message' | 'visit' | 'system';

export interface AppNotification {
  id: string;
  dedupeKey: string;
  type: NotificationType;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  timeAr: string;
  timeEn: string;
  isRead: boolean;
  targetTab: MainTab;
  targetActivitySegment?: ActivitySegment;
  targetMatchId?: string;
  actorId?: string;
}

export interface ModerationReport {
  id: string;
  reporterId: string;
  reporterName: string;
  reportedUserId: string;
  reportedUserName: string;
  reportedUserCity: string;
  reportedUserProfession: string;
  reason: string;
  messageSnippet: string;
  createdAt: string;
  status: 'open' | 'dismissed' | 'banned';
}

export interface FilterCriteria {
  query: string;
  minAge: number;
  maxAge: number;
  city: string;
  maritalStatus: 'all' | MaritalStatus;
  education: 'all' | EducationLevel;
  verifiedOnly: boolean;
}

export interface PrivacySettings {
  soundEnabled: boolean;
  readReceipts: boolean;
  showOnlineStatus: boolean;
}

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'emerald' | 'gold' | 'danger' | 'neutral';
}
