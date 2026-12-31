import type {
  Notification,
  Resource,
  Listing,
  Post,
  PublicProfile,
  Community,
  Conversation,
  Trade,
  PageResult,
  Message,
} from "@/types/api";

export const backendMessage =
  "API chưa kết nối. Thao tác này hiện chưa thể thực hiện.";

// Replace this transport boundary after the API contract is implemented.
// An unavailable resource carries no fabricated records or success response.
function unavailable<T>(): Resource<T> {
  return {
    status: "unavailable",
    error: { code: "BACKEND_UNAVAILABLE", message: backendMessage },
  };
}

export const services = {
  feed: (): Resource<PageResult<Post>> => unavailable(),
  listings: (): Resource<PageResult<Listing>> => unavailable(),
  listing: (_id: string): Resource<Listing> => unavailable(),
  post: (_id: string): Resource<Post> => unavailable(),
  profile: (_id?: string): Resource<PublicProfile> => unavailable(),
  communities: (): Resource<PageResult<Community>> => unavailable(),
  community: (_id: string): Resource<Community> => unavailable(),
  conversations: (): Resource<PageResult<Conversation>> => unavailable(),
  messages: (_id: string): Resource<PageResult<Message>> => unavailable(),
  trades: (): Resource<PageResult<Trade>> => unavailable(),
  trade: (_id: string): Resource<Trade> => unavailable(),
  notifications: (): Resource<PageResult<Notification>> => unavailable(),
  admin: (_module: string): Resource<PageResult<never>> => unavailable(),
  matching: (): Resource<PageResult<Listing>> => unavailable(),
  mutation: (_operation: string): Resource<never> => unavailable(),
};
