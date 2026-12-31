import type {
  GroupTopic,
  CampusTheme,
  ListingKind,
  ItemCondition,
  PostKind,
  OfferStatus,
  UUID,
  UserRole,
} from "./database";

export type { CampusTheme, ListingKind, ItemCondition, UUID, UserRole };
export interface Media {
  id: UUID;
  url: string;
  mime_type: string;
  width: number | null;
  height: number | null;
}
export interface PublicProfile {
  user_id: UUID;
  display_name: string;
  bio: string | null;
  public_email: string | null;
  faculty_name: string | null;
  major_name: string | null;
  verified: boolean;
  avatar: Media | null;
  avatar_preset_id: UUID | null;
  avatar_preset_path: string | null;
  cover: Media | null;
  avatar_x: number;
  avatar_y: number;
  cover_x: number;
  cover_y: number;
}
export interface Listing {
  post_id: UUID;
  author: PublicProfile;
  kind: ListingKind;
  title: string;
  body: string;
  category_id: UUID;
  condition: ItemCondition | null;
  price: string | null;
  wanted_description: string | null;
  media: Media[];
  visibility: "ACTIVE" | "HIDDEN" | "DELETED";
  status: "ACTIVE" | "RESERVED" | "COMPLETED" | "HIDDEN" | "DELETED";
}
export interface Post {
  id: UUID;
  author: PublicProfile;
  kind: PostKind;
  title: string | null;
  body: string;
  media: Media[];
  listing: Listing | null;
  created_at: string;
}
export interface Community {
  id: UUID;
  owner_id: UUID;
  name: string;
  description: string;
  topic: GroupTopic;
  member_count: number;
}
export interface Conversation {
  id: UUID;
  kind: "DIRECT" | "GROUP";
  title: string;
  related_post_id: UUID | null;
}
export interface Message {
  id: UUID;
  conversation_id: UUID;
  sender_id: UUID;
  body: string | null;
  kind: "TEXT" | "IMAGE" | "FILE" | "VOICE" | "STICKER" | "POST";
  reply_to_message_id: UUID | null;
  related_post_id: UUID | null;
  media: Media[];
  created_at: string;
}
export interface Trade {
  id: UUID;
  listing_id: UUID;
  offered_listing_id: UUID | null;
  status: OfferStatus;
  proposer_confirmed_at: string | null;
  owner_confirmed_at: string | null;
  price: string | null;
}
export interface Notification {
  id: UUID;
  kind: "TRADE" | "SOCIAL" | "CHAT" | "LISTING" | "SYSTEM";
  title: string;
  body: string;
  read_at: string | null;
  created_at: string;
}
export interface PageResult<T> {
  items: T[];
  next_cursor: string | null;
  total: number | null;
}
export interface ApiFailure {
  code:
    | "BACKEND_UNAVAILABLE"
    | "UNAUTHENTICATED"
    | "FORBIDDEN"
    | "NOT_FOUND"
    | "VALIDATION"
    | "CONFLICT";
  message: string;
  fields?: Record<string, string>;
}
export type Resource<T> =
  { status: "unavailable"; error: ApiFailure } | { status: "ready"; data: T };
