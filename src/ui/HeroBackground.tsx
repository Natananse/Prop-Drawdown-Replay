import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "./components/button";
import { useHeroPlayback, type HeroVariant } from "./useHeroPlayback";
import "./hero.css";

type VideoProps = {
  device: HeroVariant;
  mediaPath: string;
  active: boolean;
  paused: boolean;
  onPauseChange: (paused: boolean) => void;
};
function HeroVideo({
  device,
  mediaPath,
  active,
  paused,
  onPauseChange,
}: VideoProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<
    "loading" | "ready" | "playing" | "paused" | "failed"
  >("loading");
  useEffect(() => {
    const player = video.current;
    return () => {
      if (player && !player.paused) player.pause();
    };
  }, []);
  useEffect(() => {
    const player = video.current;
    if (!player) return;
    if (!active || paused) player.pause();
    else if (player.paused && player.readyState >= player.HAVE_FUTURE_DATA) {
      void player.play().catch(() => {});
    }
  }, [active, paused]);

  if (status === "failed") return null;
  const playing = status === "playing";
  const label = playing ? "Pause background" : "Play background";
  function togglePlayback() {
    const player = video.current;
    if (!player || !active) return;
    onPauseChange(!player.paused);
    if (player.paused) void player.play().catch(() => {});
    else player.pause();
  }
  return (
    <>
      <video
        ref={video}
        className="hero-video"
        data-visible={playing || status === "paused"}
        poster={`${mediaPath}-poster.webp`}
        muted
        loop
        playsInline
        autoPlay={active && !paused}
        preload="metadata"
        aria-hidden="true"
        tabIndex={-1}
        disablePictureInPicture
        onLoadedMetadata={() =>
          setStatus((current) => (current === "loading" ? "ready" : current))
        }
        onPlaying={() => setStatus("playing")}
        onPause={() =>
          setStatus((current) => (current === "playing" ? "paused" : current))
        }
        onError={(event) => {
          if (event.target === event.currentTarget) setStatus("failed");
        }}
      >
        {device === "desktop" && (
          <source src={`${mediaPath}.webm`} type="video/webm" />
        )}
        <source
          src={`${mediaPath}${device === "mobile" ? "-mobile" : ""}.mp4`}
          type="video/mp4"
          onError={() => setStatus("failed")}
        />
      </video>
      {status !== "loading" && (
        <Button
          type="button"
          variant="ghost"
          className="hero-motion"
          aria-label={label}
          title={label}
          onClick={togglePlayback}
        >
          {playing ? (
            <Pause size={15} aria-hidden="true" />
          ) : (
            <Play size={15} aria-hidden="true" />
          )}
          {label}
        </Button>
      )}
    </>
  );
}

type HeroProps = { children: ReactNode; variant?: "home" | "pricing" };
export function HeroBackground({ children, variant = "home" }: HeroProps) {
  const { hero, variant: device, active } = useHeroPlayback();
  const mediaPath = variant === "pricing" ? "/media/page2" : "/media/hero";
  const [paused, setPaused] = useState(false);
  return (
    <div
      ref={hero}
      className={`media-hero ${variant === "pricing" ? "pricing-hero" : "homepage-hero"}`}
    >
      <img
        key={mediaPath}
        className="hero-poster"
        src={`${mediaPath}-poster.webp`}
        alt=""
        loading="eager"
        fetchPriority="high"
        onError={(event) => {
          event.currentTarget.hidden = true;
        }}
      />
      {device && (
        <HeroVideo
          key={`${mediaPath}-${device}`}
          device={device}
          mediaPath={mediaPath}
          active={active}
          paused={paused}
          onPauseChange={setPaused}
        />
      )}
      <div className="page-width hero-content">{children}</div>
    </div>
  );
}
