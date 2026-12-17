"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { drawBonsai, growBonsai } from "./bonsai-model";

export function Bonsai({ light }: { light: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ start: number; angle: number } | null>(null);
  const tree = useRef<Float32Array | null>(null);
  const buffer = useRef<{ image: ImageData; depth: Float32Array } | null>(null);
  const [angle, setAngle] = useState(0);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const density = Math.min(2, window.devicePixelRatio);
      setWidth(Math.min(1440, Math.round(entry.contentRect.width * density)));
    });
    observer.observe(canvas.current!);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!width) return;
    const surface = canvas.current!;
    const context = surface.getContext("2d");
    if (!context) return;
    tree.current ??= growBonsai();
    // Reuse both buffers while dragging, especially on high-density displays.
    if (buffer.current?.image.width !== width) {
      const height = Math.round((width * 580) / 660);
      surface.width = width;
      surface.height = height;
      buffer.current = {
        image: context.createImageData(width, height),
        depth: new Float32Array(width * height),
      };
    }
    const { image, depth } = buffer.current;
    drawBonsai(tree.current, image, depth, (angle * Math.PI) / 180, light);
    context.putImageData(image, 0, 0);
  }, [angle, light, width]);

  function rotate(value: number) {
    setAngle(((value % 360) + 360) % 360);
  }

  return (
    <figure className="bonsai">
      <canvas
        ref={canvas}
        width={660}
        height={580}
        tabIndex={0}
        role="slider"
        aria-label="Rotate the digital bonsai"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(angle)}
        aria-valuetext={`${Math.round(angle)} degrees`}
        onKeyDown={(event) => {
          switch (event.key) {
            case "ArrowRight":
            case "ArrowUp":
              rotate(angle + 10);
              break;
            case "ArrowLeft":
            case "ArrowDown":
              rotate(angle - 10);
              break;
            case "Home":
              setAngle(0);
              break;
            case "End":
              setAngle(360);
              break;
            default:
              return;
          }
          event.preventDefault();
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { start: event.clientX, angle };
        }}
        onPointerMove={(event) => {
          if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const distance = event.clientX - drag.current.start;
          rotate(drag.current.angle + (240 * distance) / event.currentTarget.clientWidth);
        }}
        onPointerUp={(event) => {
          if (event.isPrimary && drag.current && Math.abs(event.clientX - drag.current.start) < 3) {
            rotate(drag.current.angle + 30);
          }
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        A bonsai tree composed of thousands of points.
      </canvas>
      <figcaption>
        {angle === 0 ? (
          <span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6.5 8C3.8 8.8 2 10.3 2 12c0 2.5 4.5 4.5 10 4.5S22 14.5 22 12c0-1.7-1.8-3.2-4.5-4M13 13.5l-3 3 3 3" />
            </svg>
            <span className="pointer-hint">Drag to rotate</span>
            <span className="keyboard-hint">← → to rotate</span>
          </span>
        ) : (
          <button
            onClick={() => {
              setAngle(0);
              canvas.current?.focus({ preventScroll: true });
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 11a9 9 0 1 1 2.5 7M3 5v6h6" />
            </svg>
            Reset view
          </button>
        )}
      </figcaption>
    </figure>
  );
}
