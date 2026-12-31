// Frontend value types from the V59 SQL schema.
export type UUID = string;
export type UserRole = "USER" | "ADMIN";
export type CampusTheme = "LIGHT" | "DARK" | "SYSTEM";
export type PostKind =
  "LISTING" | "SHARE" | "TEAM" | "STUDY" | "FOUND" | "WANTED";
export type ListingKind = "SALE" | "EXCHANGE" | "GIVEAWAY" | "WANTED";
export type ItemCondition = "LIKE_NEW" | "GOOD" | "USED";
export type GroupTopic = "TEAM" | "STUDY" | "FOUND" | "HOBBY" | "OTHER";
export type OfferStatus =
  "PENDING" | "ACCEPTED" | "COMPLETED" | "REJECTED" | "CANCELLED";
