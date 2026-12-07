import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "./components/button";
import { useHeroPlayback, type HeroVariant } from "./useHeroPlayback";
import "./hero.css";

type VideoProps = {
  variant: HeroVariant;
  active: boolean;
  paused: boolean;
  onPauseChange: (paused: boolean) => void;
};
function HeroVideo({ variant, active, paused, onPauseChange }: VideoProps) {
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
        poster="/media/hero-poster.webp"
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
        {variant === "desktop" && (
          <source src="/media/hero.webm" type="video/webm" />
        )}
        <source
          src={
            variant === "mobile" ? "/media/hero-mobile.mp4" : "/media/hero.mp4"
          }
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

export function HeroBackground({ children }: { children: ReactNode }) {
  const { hero, variant, active } = useHeroPlayback();
  const [paused, setPaused] = useState(false);
  return (
    <div ref={hero} className="homepage-hero">
      <img
        className="hero-poster"
        src="/media/hero-poster.webp"
        alt=""
        loading="eager"
        fetchPriority="high"
        onError={(event) => {
          event.currentTarget.hidden = true;
        }}
      />
      {variant && (
        <HeroVideo
          key={variant}
          variant={variant}
          active={active}
          paused={paused}
          onPauseChange={setPaused}
        />
      )}
      <div className="page-width hero-content">{children}</div>
    </div>
  );
}
