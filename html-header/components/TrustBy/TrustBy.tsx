"use client";

import { useEffect, useMemo, useState, type ReactNode, type CSSProperties } from "react";
import Image from "next/image";
import styles from "./TrustBy.module.css";
import { AlumniCompanies } from "@/types/homePage";

interface TrustByProps {
  trustbyData?: AlumniCompanies | null;
}

const SLIDE_GAP = 20; // px – keep in sync with CSS gap
const MAX_CONTAINER_WIDTH = 1300;
const MIN_CONTAINER_WIDTH = 320;
const RESPONSIVE_PADDING = 100;
const PX_PER_SECOND = 60; // animation speed baseline

const getResponsiveSlideWidth = (width: number) => {
  if (width <= 480) return 112;
  if (width <= 768) return 120;
  if (width <= 1024) return 160;
  return 174;
};

const toRem = (px: number) => `${px / 16}rem`;

type TrackStyle = CSSProperties & {
  "--scroll-distance"?: string;
  "--animation-duration"?: string;
};

export default function TrustBy({ trustbyData }: TrustByProps) {
  const [viewportWidth, setViewportWidth] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let frame: number | null = null;

    const updateDimensions = () => {
      if (frame !== null) {
        cancelAnimationFrame(frame);
      }

      frame = window.requestAnimationFrame(() => {
        setViewportWidth(window.innerWidth);
        frame = null;
      });
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);

    return () => {
      if (frame !== null) {
        cancelAnimationFrame(frame);
      }
      window.removeEventListener("resize", updateDimensions);
    };
  }, []);

  if (!trustbyData?.images?.length) {
    return null;
  }

  const slideWidth = viewportWidth ? getResponsiveSlideWidth(viewportWidth) : 174;
  const availableWidth = viewportWidth
    ? Math.max(viewportWidth - RESPONSIVE_PADDING, MIN_CONTAINER_WIDTH)
    : MAX_CONTAINER_WIDTH;
  const containerWidth = Math.min(availableWidth, MAX_CONTAINER_WIDTH);
  const images = trustbyData.images;
  const imageCount = images.length;

  const derived = useMemo(() => {
    if (!imageCount) {
      return {
        shouldAnimate: false,
        duplicationFactor: 1,
        animationDistance: 0,
        animationDuration: 0,
        contentFitsInContainer: true,
      };
    }

    const visibleSetWidth =
      imageCount * slideWidth + Math.max(imageCount - 1, 0) * SLIDE_GAP;
    const patternWidth = visibleSetWidth + SLIDE_GAP; // include trailing gap for seamless reset
    const fits = visibleSetWidth <= containerWidth;
    const duplicationFactor = fits ? 1 : 2;
    const animationDistance = fits ? 0 : patternWidth;
    const animationDuration = fits
      ? 0
      : Math.max(animationDistance / PX_PER_SECOND, 16);

    return {
      shouldAnimate: !fits,
      duplicationFactor,
      animationDistance,
      animationDuration,
      contentFitsInContainer: fits,
    };
  }, [imageCount, slideWidth, containerWidth]);

  const duplicatedImages = useMemo(() => {
    if (!derived.shouldAnimate) {
      return images;
    }

    const clones: typeof images = [];
    for (let index = 0; index < derived.duplicationFactor; index += 1) {
      clones.push(...images);
    }

    return clones;
  }, [images, derived.shouldAnimate, derived.duplicationFactor]);

  const sliderClassName = [
    styles.slider,
    derived.contentFitsInContainer ? styles.noScroll : "",
  ]
    .filter(Boolean)
    .join(" ");

  const animationStyle: TrackStyle | undefined = derived.shouldAnimate
    ? {
        "--scroll-distance": toRem(derived.animationDistance),
        "--animation-duration": `${derived.animationDuration}s`,
      }
    : undefined;

  const slideStyle: CSSProperties = {
    width: toRem(slideWidth),
  };

  return (
    <div className={styles.TrustByContainer}>
      {trustbyData.title && (
        <h2 className={styles.heading}>
          {formatHighlightedText(trustbyData.title)}
        </h2>
      )}

      {["forward", "reverse"].map((direction) => {
        const trackClassName = [
          styles.slideTrack,
          derived.shouldAnimate ? styles.slideTrackAnimate : "",
          direction === "reverse" && derived.shouldAnimate
            ? styles.slideTrackReverse
            : "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <div className={sliderClassName} key={direction}>
            <div className={trackClassName} style={animationStyle}>
              {duplicatedImages.map((image, index) => (
                <div
                  key={`${image?.id ?? "logo"}-${direction}-${index}`}
                  className={styles.slide}
                  style={slideStyle}
                >
                  {image?.url && (
                    <Image
                      src={image.url}
                      alt={image?.alternativeText ?? "Company logo"}
                      width={250}
                      height={100}
                      className={styles.logo}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function formatHighlightedText(text?: string): ReactNode {
  if (!text) return null;

  const parts = text.split("$");

  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <span key={`${part}-${index}`} className={styles.highlight}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}
