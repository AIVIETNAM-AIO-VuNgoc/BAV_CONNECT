import { ComposeChoices } from "@/components/compose-choices";
import { FormRoute } from "@/components/form-route";
import { FeedScreen, PostForm } from "@/features/feed/feed-screen";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const topic =
    typeof type === "string" &&
    ["TEAM", "STUDY", "SHARE", "FOUND", "WANTED"].includes(type)
      ? type
      : null;
  return (
    <FormRoute
      title={topic ? "Tạo bài viết" : "Tạo bài đăng"}
      parent="/feed"
      background={<FeedScreen />}
    >
      {topic ? (
        <PostForm key={topic} initialTopic={topic} />
      ) : (
        <ComposeChoices />
      )}
    </FormRoute>
  );
}
