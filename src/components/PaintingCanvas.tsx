import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { BRUSH_SIZES } from '../data/studioData';
import { BrushSizePreset, CanvasProgressMetrics, ToolType } from '../types';
import { ChallengeGuides } from './ChallengeGuides';

export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 800;
const MAX_HISTORY = 40;

interface HistoryEntry {
  imageData: ImageData;
  strokeCount: number;
  colorsUsed: string[];
  coveragePercent: number;
}

export interface PaintingCanvasHandle {
  undo: () => boolean;
  redo: () => boolean;
  clear: (recordHistory?: boolean) => void;
  savePng: (fileName?: string) => void;
  getDataUrl: () => string;
  getMetrics: () => CanvasProgressMetrics;
}

interface PaintingCanvasProps {
  tool: ToolType;
  color: string;
  brushSize: BrushSizePreset;
  disabled?: boolean;
  guideId?: 'flower' | 'butterfly' | 'landscape' | null;
  showGuide?: boolean;
  onMetricsChange?: (metrics: CanvasProgressMetrics) => void;
}

interface Point {
  x: number;
  y: number;
}

function computeCoveragePercent(imageData: ImageData): number {
  const data = imageData.data;
  const step = 6;
  let sampled = 0;
  let painted = 0;

  for (let y = 0; y < imageData.height; y += step) {
    for (let x = 0; x < imageData.width; x += step) {
      const idx = (y * imageData.width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      sampled++;
      if (r < 244 || g < 244 || b < 244) {
        painted++;
      }
    }
  }

  if (sampled === 0) return 0;
  return Number(((painted / sampled) * 100).toFixed(2));
}

export const PaintingCanvas = forwardRef<PaintingCanvasHandle, PaintingCanvasProps>(
  (
    {
      tool,
      color,
      brushSize,
      disabled = false,
      guideId = null,
      showGuide = false,
      onMetricsChange,
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const historyRef = useRef<HistoryEntry[]>([]);
    const historyIndexRef = useRef<number>(-1);

    const isDrawingRef = useRef(false);
    const activePointerIdRef = useRef<number | null>(null);
    const lastPointRef = useRef<Point | null>(null);
    const midPointRef = useRef<Point | null>(null);
    const strokeColorsRef = useRef<Set<string>>(new Set());
    const strokeCountRef = useRef<number>(0);

    const [cursorPos, setCursorPos] = useState<{ x: number; y: number; visible: boolean }>({
      x: 0,
      y: 0,
      visible: false,
    });
    const [fittedSize, setFittedSize] = useState<{ width: number; height: number } | null>(
      null
    );
    const [displayScale, setDisplayScale] = useState(1);

    const emitMetrics = useCallback(() => {
      const currentEntry = historyRef.current[historyIndexRef.current];
      const metrics: CanvasProgressMetrics = {
        strokeCount: currentEntry?.strokeCount ?? 0,
        colorsUsed: currentEntry?.colorsUsed ?? [],
        coveragePercent: currentEntry?.coveragePercent ?? 0,
        canUndo: historyIndexRef.current > 0,
        canRedo: historyIndexRef.current < historyRef.current.length - 1,
      };
      onMetricsChange?.(metrics);
      return metrics;
    }, [onMetricsChange]);

    const fillWhiteAndInit = useCallback(
      (recordHistory: boolean) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.restore();

        const snapshot = ctx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        const blankEntry: HistoryEntry = {
          imageData: snapshot,
          strokeCount: 0,
          colorsUsed: [],
          coveragePercent: 0,
        };

        strokeColorsRef.current = new Set();
        strokeCountRef.current = 0;

        if (recordHistory && historyRef.current.length > 0) {
          const nextHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
          nextHistory.push(blankEntry);
          if (nextHistory.length > MAX_HISTORY) {
            nextHistory.shift();
          }
          historyRef.current = nextHistory;
          historyIndexRef.current = nextHistory.length - 1;
        } else {
          historyRef.current = [blankEntry];
          historyIndexRef.current = 0;
        }

        emitMetrics();
      },
      [emitMetrics]
    );

    useEffect(() => {
      fillWhiteAndInit(false);
    }, [fillWhiteAndInit]);

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const updateFit = () => {
        const rect = container.getBoundingClientRect();
        const pad = 8;
        const availW = Math.max(180, rect.width - pad);
        const availH = Math.max(120, rect.height - pad);
        const aspect = CANVAS_WIDTH / CANVAS_HEIGHT;

        let width = availW;
        let height = width / aspect;
        if (height > availH) {
          height = availH;
          width = height * aspect;
        }

        const roundedW = Math.floor(width);
        const roundedH = Math.floor(height);
        setFittedSize({ width: roundedW, height: roundedH });
        setDisplayScale(roundedW / CANVAS_WIDTH);
      };

      updateFit();
      const observer = new ResizeObserver(updateFit);
      observer.observe(container);
      return () => observer.disconnect();
    }, []);

    const getStrokeWidth = useCallback((): number => {
      const preset = BRUSH_SIZES[brushSize];
      if (tool === 'pencil') return preset.pencilPx;
      if (tool === 'eraser') return preset.eraserPx;
      return preset.brushPx;
    }, [brushSize, tool]);

    const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      return {
        x: ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
        y: ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
      };
    };

    const drawPencilSegment = (
      ctx: CanvasRenderingContext2D,
      from: Point,
      ctrl: Point,
      to: Point,
      width: number,
      strokeColor: string
    ) => {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = strokeColor;

      // Primary crisp graphite/coloured pencil core
      ctx.globalAlpha = 0.84;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.quadraticCurveTo(ctrl.x, ctrl.y, to.x, to.y);
      ctx.stroke();

      // Subtle paper-grain double pass
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = Math.max(1, width * 0.65);
      ctx.beginPath();
      ctx.moveTo(from.x + 0.8, from.y - 0.6);
      ctx.quadraticCurveTo(ctrl.x - 0.6, ctrl.y + 0.7, to.x + 0.6, to.y - 0.5);
      ctx.stroke();
      ctx.restore();
    };

    const drawBrushSegment = (
      ctx: CanvasRenderingContext2D,
      from: Point,
      ctrl: Point,
      to: Point,
      width: number,
      strokeColor: string,
      isEraser: boolean
    ) => {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = isEraser ? '#FFFFFF' : strokeColor;
      ctx.lineWidth = width;
      ctx.globalAlpha = 1;
      if (!isEraser) {
        ctx.shadowColor = strokeColor;
        ctx.shadowBlur = Math.min(2.5, width * 0.14);
      }
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.quadraticCurveTo(ctrl.x, ctrl.y, to.x, to.y);
      ctx.stroke();
      ctx.restore();
    };

    const drawDot = (ctx: CanvasRenderingContext2D, point: Point) => {
      const width = getStrokeWidth();
      const isEraser = tool === 'eraser';
      ctx.save();
      ctx.fillStyle = isEraser ? '#FFFFFF' : color;
      ctx.globalAlpha = tool === 'pencil' ? 0.85 : 1;
      if (!isEraser && tool === 'brush') {
        ctx.shadowColor = color;
        ctx.shadowBlur = Math.min(2.5, width * 0.14);
      }
      ctx.beginPath();
      ctx.arc(point.x, point.y, width / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const pushHistorySnapshot = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const snapshot = ctx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      const coverage = computeCoveragePercent(snapshot);

      const entry: HistoryEntry = {
        imageData: snapshot,
        strokeCount: strokeCountRef.current,
        colorsUsed: Array.from(strokeColorsRef.current),
        coveragePercent: coverage,
      };

      const nextHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
      nextHistory.push(entry);
      if (nextHistory.length > MAX_HISTORY) {
        nextHistory.shift();
      }
      historyRef.current = nextHistory;
      historyIndexRef.current = nextHistory.length - 1;
      emitMetrics();
    }, [emitMetrics]);

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (disabled) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d', { willReadFrequently: true });
      const point = getCanvasPoint(e);
      if (!canvas || !ctx || !point) return;

      e.preventDefault();
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is unsupported
      }

      isDrawingRef.current = true;
      activePointerIdRef.current = e.pointerId;
      lastPointRef.current = point;
      midPointRef.current = point;

      drawDot(ctx, point);

      if (tool !== 'eraser') {
        strokeCountRef.current += 1;
        const normalized = color.toUpperCase();
        if (normalized !== '#FFFFFF') {
          strokeColorsRef.current.add(normalized);
        }
      }
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (canvas && e.pointerType === 'mouse') {
        const rect = canvas.getBoundingClientRect();
        setCursorPos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          visible: !disabled,
        });
      }

      if (!isDrawingRef.current || disabled) return;
      if (activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) {
        return;
      }

      const ctx = canvas?.getContext('2d', { willReadFrequently: true });
      const currentPoint = getCanvasPoint(e);
      const lastPoint = lastPointRef.current;
      const prevMid = midPointRef.current;
      if (!ctx || !currentPoint || !lastPoint || !prevMid) return;

      e.preventDefault();
      const newMid: Point = {
        x: (lastPoint.x + currentPoint.x) / 2,
        y: (lastPoint.y + currentPoint.y) / 2,
      };

      const width = getStrokeWidth();
      if (tool === 'pencil') {
        drawPencilSegment(ctx, prevMid, lastPoint, newMid, width, color);
      } else {
        drawBrushSegment(ctx, prevMid, lastPoint, newMid, width, color, tool === 'eraser');
      }

      lastPointRef.current = currentPoint;
      midPointRef.current = newMid;
    };

    const finishStroke = (e?: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current) return;
      const canvas = canvasRef.current;
      if (e && canvas) {
        try {
          if (canvas.hasPointerCapture(e.pointerId)) {
            canvas.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore release failures
        }
      }
      isDrawingRef.current = false;
      activePointerIdRef.current = null;
      lastPointRef.current = null;
      midPointRef.current = null;
      pushHistorySnapshot();
    };

    useImperativeHandle(
      ref,
      () => ({
        undo: () => {
          if (historyIndexRef.current <= 0) return false;
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext('2d', { willReadFrequently: true });
          if (!ctx) return false;

          historyIndexRef.current -= 1;
          const entry = historyRef.current[historyIndexRef.current];
          ctx.putImageData(entry.imageData, 0, 0);
          strokeCountRef.current = entry.strokeCount;
          strokeColorsRef.current = new Set(entry.colorsUsed);
          emitMetrics();
          return true;
        },
        redo: () => {
          if (historyIndexRef.current >= historyRef.current.length - 1) return false;
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext('2d', { willReadFrequently: true });
          if (!ctx) return false;

          historyIndexRef.current += 1;
          const entry = historyRef.current[historyIndexRef.current];
          ctx.putImageData(entry.imageData, 0, 0);
          strokeCountRef.current = entry.strokeCount;
          strokeColorsRef.current = new Set(entry.colorsUsed);
          emitMetrics();
          return true;
        },
        clear: (recordHistory = true) => {
          fillWhiteAndInit(recordHistory);
        },
        savePng: (fileName = 'paint-your-world-artwork.png') => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          try {
            const url = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = fileName;
            link.href = url;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          } catch {
            // Gracefully handle export failures
          }
        },
        getDataUrl: () => {
          const canvas = canvasRef.current;
          if (!canvas) return '';
          try {
            return canvas.toDataURL('image/png');
          } catch {
            return '';
          }
        },
        getMetrics: () => emitMetrics(),
      }),
      [emitMetrics, fillWhiteAndInit]
    );

    const previewDiameter = Math.max(6, getStrokeWidth() * displayScale);

    return (
      <div
        ref={containerRef}
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
      >
        <div
          className="studio-canvas-shadow relative overflow-hidden rounded-2xl border border-[#E9DCF7] bg-white"
          style={
            fittedSize
              ? { width: fittedSize.width, height: fittedSize.height }
              : { width: '100%', maxHeight: '100%', aspectRatio: '3 / 2' }
          }
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            onPointerLeave={() => {
              setCursorPos((prev) => ({ ...prev, visible: false }));
            }}
            className={`block h-full w-full touch-none select-none bg-white ${
              disabled ? 'cursor-not-allowed' : 'cursor-crosshair'
            }`}
            aria-label="Digital painting canvas"
          />

          {/* Traceable Challenge Guide Overlay */}
          {guideId && showGuide && <ChallengeGuides guideId={guideId} />}

          {/* Desktop Brush Size Preview Ring */}
          {cursorPos.visible && !disabled && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border transition-transform duration-75"
              style={{
                left: cursorPos.x,
                top: cursorPos.y,
                width: previewDiameter,
                height: previewDiameter,
                borderColor: tool === 'eraser' ? '#6B21A8' : color === '#FFFFFF' ? '#9E9E9E' : color,
                backgroundColor:
                  tool === 'eraser'
                    ? 'rgba(255,255,255,0.6)'
                    : 'rgba(255,255,255,0.12)',
                boxShadow: '0 0 0 1px rgba(255,255,255,0.85)',
              }}
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    );
  }
);

PaintingCanvas.displayName = 'PaintingCanvas';
