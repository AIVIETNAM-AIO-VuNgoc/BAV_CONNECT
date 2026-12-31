import { ChatScreen } from "@/features/chat/chat-screen";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ChatScreen conversationId={id} />;
}
