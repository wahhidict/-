/**
 * Mithaq Domain Models
 * Clean TypeScript interfaces designed to map 1:1 to Supabase PostgreSQL tables
 * and future Flutter Dart freezed/json_serializable models.
 */

export type Gender = 'male' | 'female';

export type MaritalStatus = 'single' | 'divorced' | 'widowed';

export type EducationLevel = 'high_school' | 'diploma' | 'bachelor' | 'master' | 'phd';

export type AccountStatus = 'verified' | 'pending' | 'rejected' | 'banned';

export type UserRole = 'user' | 'admin';

export type MainTab = 'discover' | 'requests' | 'chats' | 'profile';

export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled';

export interface UserProfile {
  id: string;
  fullName: string;
  displayInitials: string;
  age: number;
  gender: Gender;
  city: string;
  profession: string;
  maritalStatus: MaritalStatus;
  education: EducationLevel;
  bio: string;
  familyValues: string;
  marriageTimeline: string;
  commitmentNote: string;
  heightCm?: number;
  avatarUrl?: string;
  avatarTone: string;
  photoBlurred: boolean;
  accountStatus: AccountStatus;
  joinedAt: string;
  guardianContactReady?: boolean;
}

export interface ConnectionRequest {
  id: string;
  senderId: string;
  receiverId: string;
  introMessage: string;
  status: RequestStatus;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  matchId: string;
  senderId: string;
  text: string;
  timestamp: string;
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
  minAge: number;
  maxAge: number;
  city: string;
  maritalStatus: 'all' | MaritalStatus;
  education: 'all' | EducationLevel;
}

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'emerald' | 'gold' | 'danger' | 'neutral';
}
