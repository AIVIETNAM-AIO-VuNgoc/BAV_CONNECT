import { PixelArt } from "@/components/ui";

export default function Page() {
  return (
    <div className="social-board social-single">
      <div className="social-empty">
        <PixelArt kind="posts" />
        <h3>Chưa có bài viết</h3>
        <p>API chưa kết nối. Bài viết của bạn sẽ hiển thị tại đây.</p>
      </div>
    </div>
  );
}
