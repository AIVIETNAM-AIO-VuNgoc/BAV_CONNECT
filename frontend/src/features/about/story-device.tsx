import { memo, type CSSProperties, type RefObject } from "react";
import { aboutContent } from "./about-content";
import { clamp, ease, mix, smooth, type Mode } from "./story-world";
import type { AppBounds } from "./use-story-motion";

export function Mark({
  name,
  imageRef,
}: {
  name: string;
  imageRef?: RefObject<HTMLImageElement | null>;
}) {
  return (
    <img
      ref={imageRef}
      className={`story-pixel-icon ${name === "logo" ? "story-logo" : ""}`}
      src={`/assets/${name === "logo" ? "logo-story.webp" : name + ".png"}`}
      alt=""
    />
  );
}

type Member = (typeof aboutContent.members)[number];
type DeviceProps = {
  member?: Member;
  mode: Mode;
  focused: boolean;
  waking: boolean;
  screen: RefObject<HTMLDivElement | null>;
  icon: RefObject<HTMLImageElement | null>;
  unlock?: number;
  open?: number;
  bounds: AppBounds;
  advance: (direction: 1 | -1) => void;
};

function expansion(t: number, { dx, dy, sx, sy }: AppBounds): CSSProperties {
  const q = ease(t);
  return {
    transform: `translate3d(${dx * (1 - q)}px,${dy * (1 - q)}px,0) scale(${mix(sx, 1, q)},${mix(sy, 1, q)})`,
    opacity: smooth(clamp((t - 0.045) / 0.24)),
    borderRadius: mix(72, 0, q),
    "--app-content-opacity": smooth(clamp((t - 0.25) / 0.65)),
  } as CSSProperties;
}

function PhoneIntro({
  mode,
  focused,
  advance,
  icon,
  unlock,
}: Pick<DeviceProps, "mode" | "focused" | "advance" | "icon" | "unlock">) {
  const locked = focused && mode === "lock";
  const home = focused && mode === "apps";
  return (
    <>
      <div
        className="world-screen-layer world-lock"
        aria-hidden={!locked}
        inert={!locked}
        style={
          unlock === undefined
            ? undefined
            : {
                transform: `translate3d(0,${-100 * smooth(unlock)}%,0)`,
                opacity: 1 - smooth(clamp((unlock - 0.18) / 0.66)),
              }
        }
      >
        <div className="story-lockscreen">
          <div className="lock-status">
            <span>● ● ●</span>
            <span>▰ 100%</span>
          </div>
          <div className="lock-clock">09:41</div>
          <p>Campus · BAV Connect</p>
          <div className="lock-notification">
            <Mark name="chat" />
            <div>
              <b>Kết nối mới</b>
              <small>Sẵn sàng khám phá campus?</small>
            </div>
          </div>
          <button
            type="button"
            className="lock-unlock"
            id="story-unlock"
            onClick={() => advance(1)}
          >
            ⌃<span>Vuốt lên để mở khóa</span>
          </button>
        </div>
      </div>
      <div
        className="world-screen-layer world-apps"
        aria-hidden={!home}
        inert={!home}
      >
        <div className="story-appscreen">
          <div className="lock-status">
            <span>09:41</span>
            <span>▰ 100%</span>
          </div>
          <div className="story-app-grid">
            <button
              type="button"
              id="story-launch"
              className="story-app-launch"
              onClick={() => advance(1)}
            >
              <Mark name="logo" imageRef={icon} />
              <span>BAV Connect</span>
            </button>
            {[
              ["books", "Học tập"],
              ["chat", "Tin nhắn"],
              ["bag", "Campus"],
            ].map(([name, label]) => (
              <div key={name}>
                <Mark name={name} />
                <span>{label}</span>
              </div>
            ))}
          </div>
          <div className="story-dock" aria-hidden="true">
            <Mark name="home" />
            <Mark name="swap" />
            <Mark name="avatar" />
          </div>
        </div>
      </div>
    </>
  );
}

function Greeting({ member }: { member?: Member }) {
  if (!member)
    return (
      <div className="story-hello">
        <Mark name="logo" />
        <h1>
          Chào mừng đến với
          <br />
          BAV Connect!
        </h1>
        <p>Mọi kết nối đều bắt đầu từ đây.</p>
      </div>
    );
  return (
    <div className="story-hello member-hello">
      <div className="story-member-avatar">
        <Mark name="avatar" />
      </div>
      <h2>{member.name}</h2>
      <p>Đã kết nối</p>
      <span className="story-connected">
        <i /> Online · Demo
      </span>
    </div>
  );
}

function ProjectDetail() {
  return (
    <div className="story-detail project-detail">
      <Mark name="logo" />
      <h1>BAV Connect</h1>
      <p className="story-subtitle">Đồ cũ, chuyện mới. Kết nối nhiều hơn.</p>
      <p>
        Nền tảng mua bán, trao đổi vật phẩm và kết nối cộng đồng sinh viên Học
        viện Ngân hàng.
      </p>
      <div className="story-project-features">
        <span>
          <Mark name="bag" /> Mua bán
        </span>
        <span>
          <Mark name="swap" /> Trao đổi
        </span>
        <span>
          <Mark name="chat" /> Cộng đồng
        </span>
      </div>
      <small>Dự án nhóm · Dev Champion · Prototype</small>
    </div>
  );
}
function MemberDetail({ member }: { member: Member }) {
  return (
    <div className="story-detail member-detail">
      <div className="story-member-avatar">
        <Mark name="avatar" />
      </div>
      <span className="story-subtitle">Đội ngũ BAV Connect</span>
      <h1>{member.name}</h1>
      <strong>{member.role}</strong>
      <p>{member.description}</p>
      <small>Hồ sơ minh họa · Chưa có thông tin thật</small>
    </div>
  );
}

// Projection changes every frame. Keep the hardware and its screens mounted.
export const StoryDevice = memo(function StoryDevice({
  member,
  mode,
  focused,
  screen,
  icon,
  unlock,
  open,
  bounds,
  advance,
  waking,
}: DeviceProps) {
  const device = member?.device ?? "phone";
  const hello = focused && mode === "hello";
  const detail = focused && mode === "detail";
  return (
    <div
      className={`story-device device-${device}`}
      style={
        { "--device-accent": member?.accent ?? "#a5a0ff" } as CSSProperties
      }
    >
      <div className="story-hardware">
        <div
          ref={member ? undefined : screen}
          className="story-screen screen-on"
          data-wake={waking || undefined}
        >
          {!member && (
            <PhoneIntro
              icon={icon}
              mode={mode}
              focused={focused}
              unlock={unlock}
              advance={advance}
            />
          )}
          <div
            className="world-screen-layer world-hello"
            aria-hidden={!hello}
            inert={!hello}
          >
            <Greeting member={member} />
          </div>
          <div
            className="world-screen-layer world-detail"
            aria-hidden={!detail}
            inert={!detail}
            style={open === undefined ? undefined : expansion(open, bounds)}
          >
            {member ? <MemberDetail member={member} /> : <ProjectDetail />}
          </div>
          <div className="story-off-screen" />
        </div>
        {device === "phone" ? (
          <>
            <span className="story-island" />
            <span className="story-home-indicator" />
          </>
        ) : (
          <span className="story-camera" />
        )}
      </div>
      {device === "laptop" && <span className="story-laptop-base" />}
      {device === "desktop" && (
        <>
          <span className="story-monitor-stand" />
          <span className="story-tower">
            <i />
            <b />
          </span>
        </>
      )}
    </div>
  );
});
