"use client";

import { useEffect, useRef, useState } from "react";
import { LineArrow } from "./line-arrow";
import { trackEvent } from "./analytics";

const videos = [
  { id: "UcIaaAsZbNQ", title: "Kinetic Human-computer Interactive Sculpture - In refuting stillness" },
  { id: "kBtZKAc581c", title: "CS50py final project 2025" },
  { id: "PYp8ftdC-Lw", title: "cs50x Emotion final project - Amir Shamani" },
  { id: "Hq1kjCIE1tE", title: "PANTOGRAPH STRUCTURES WORKSHOP – TEHRAN" },
  { id: "cnT-m4wspdY", title: "From Design to Construction of Pantograph Structures workshop" },
  { id: "62fUfbJKM_A", title: "iARTech Workshop preparation  Demo" },
  { id: "3052bnP1KhQ", title: "SCISSOR LIKE STRUCTURES WORKSHOP trailer1" },
  { id: "TYdYxblhzgE", title: "SCISSOR  LIKE STRUCTURES WORKSHOP – MASHHAD (part2)" },
  { id: "NsTqQDEzM1c", title: "Reciprocal Structures Workshop Introduction" },
  { id: "Up19Bxxa5_8", title: "Technological Structures in Architecture" },
  { id: "VDTZhVueCCQ", title: "PANTOGRAPH STRUCTURES WORKSHOP – TEHRAN Trailer2" },
] as const;

export function YouTubeGallery() {
  const [expanded, setExpanded] = useState(false);
  const fifthCard = useRef<HTMLElement>(null);
  const visibleVideos = expanded ? videos : videos.slice(0, 4);
  const hiddenVideoCount = Math.max(0, videos.length - 4);

  useEffect(() => {
    if (!expanded) return;
    const frame = window.requestAnimationFrame(() => fifthCard.current?.focus({ preventScroll: true }));
    return () => window.cancelAnimationFrame(frame);
  }, [expanded]);

  const showRemainingVideos = () => {
    trackEvent("expand_video_gallery", { revealed_videos: hiddenVideoCount });
    setExpanded(true);
  };

  return (
    <>
    <div className="video-grid" aria-label="Selected YouTube videos" aria-live="polite">
      {visibleVideos.map(({ id, title }, index) => {
        const number = String(index + 1).padStart(2, "0");
        const youtubeUrl = `https://youtu.be/${id}`;

        return (
          <article className={`video-card ${index >= 4 ? "video-card-new" : ""}`} key={id} ref={index === 4 ? fifthCard : undefined} tabIndex={index === 4 ? -1 : undefined}>
            <div className="video-frame">
              <a
                className="video-preview"
                href={youtubeUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open ${title} on YouTube in a new tab`}
                onClick={() => trackEvent("youtube_click", { video_id: id, video_title: title, link_location: "thumbnail" })}
              >
                <img
                  src={`/videos/${id}.webp`}
                  alt=""
                  loading="lazy"
                  width="480"
                  height="360"
                />
                <span className="video-play" aria-hidden="true"><i /></span>
              </a>
            </div>
            <h3><a className="video-title-link" href={youtubeUrl} target="_blank" rel="noreferrer" onClick={() => trackEvent("youtube_click", { video_id: id, video_title: title, link_location: "title" })}>{title}</a></h3>
            <div className="video-caption">
              <span>FILM / {number}</span>
              <a href={youtubeUrl} target="_blank" rel="noreferrer" onClick={() => trackEvent("youtube_click", { video_id: id, video_title: title, link_location: "caption" })}>
                View on YouTube <LineArrow />
              </a>
            </div>
          </article>
        );
      })}
    </div>
    {!expanded && (
      <button className="show-more video-show-more" type="button" onClick={showRemainingVideos}>
        Show More <span aria-hidden="true">+{String(hiddenVideoCount).padStart(2, "0")}</span>
      </button>
    )}
    </>
  );
}
