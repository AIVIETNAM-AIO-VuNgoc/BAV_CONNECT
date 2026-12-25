// Các kiểu dữ liệu mô phỏng; không phải DTO API production.
export type Kind = 'SALE' | 'EXCHANGE' | 'GIVEAWAY' | 'WANTED';
export type Product = {
  id: string;
  title: string;
  kind: Kind;
  price: number;
  category: string;
  condition: string;
  owner: string;
  initials: string;
  photo: number;
  description: string;
  time: string;
  status: 'ACTIVE' | 'PENDING' | 'RESERVED' | 'COMPLETED' | 'CLOSED';
  want?: string;
  mine?: boolean;
};
export type Post = {
  id: string;
  kind: string;
  title: string;
  body: string;
  owner: string;
  initials: string;
  tags: string[];
  time: string;
  joined?: boolean;
  mine?: boolean;
};
export type Offer = {
  id: string;
  productId: string;
  amount: number;
  message: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';
  incoming?: boolean;
  person: string;
  kind: Kind;
  item?: string;
  itemId?: string;
};
export type Tx = {
  id: string;
  productId: string;
  itemIds?: string[];
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  mine: boolean;
  other: boolean;
  review?: number;
};
export type Chat = {
  id: string;
  name: string;
  initials: string;
  product: string;
  messages: { text: string; me: boolean; time: string }[];
};
