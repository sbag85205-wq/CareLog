"use client";

import { Pill } from "lucide-react";
import { useState } from "react";
import { cn } from "@/components/patient-ui/kit";
import { useDrugImageUrl } from "@/lib/drug-image-client";
import { drugVisualKind } from "@/lib/rx/drug-visual";

type DrugLike = { name: string; externalItemSeq?: string; company?: string };

const BOX = {
  xs: "h-10 w-10 rounded-[0.75rem]",
  sm: "h-12 w-12 rounded-[0.875rem]",
  md: "h-14 w-14 rounded-[1rem]",
  lg: "h-28 w-28 rounded-[1.25rem] sm:h-32 sm:w-32",
} as const;
const ICON = { xs: "h-5 w-5", sm: "h-6 w-6", md: "h-7 w-7", lg: "h-12 w-12" } as const;

export const IMAGE_SOURCE_TEXT = {
  easy: "식품의약품안전처 의약품개요정보(e약은요)",
  grain: "식품의약품안전처 의약품 낱알식별정보",
} as const;

/**
 * 약 사진 / 기본 아이콘
 * - 식약처 제품(품목기준코드)만 공식 사진 — 같은 코드일 때만, 불러오지 못하면 기본 아이콘
 * - 직접 입력한 약: 기본 아이콘 · 체험용 가상 약: '체험' 표시가 붙은 아이콘 (실제 제품 사진 아님)
 * - size lg 는 아래에 출처·안내 문구를 함께 (목록·체크에서는 작은 썸네일만)
 */
export function DrugImage({ item, size = "sm", caption, className }: { item: DrugLike; size?: keyof typeof BOX; caption?: boolean; className?: string }) {
  const kind = drugVisualKind(item);
  const info = useDrugImageUrl(kind === "official" ? item.externalItemSeq! : null);
  const [broken, setBroken] = useState<string | null>(null);
  const url = info && info.url !== broken ? info.url : null;
  const showCaption = caption ?? size === "lg";

  const box = url ? (
    <span className={cn("relative block shrink-0 overflow-hidden border border-line bg-white", BOX[size])}>
      {/* eslint-disable-next-line @next/next/no-img-element -- 식약처 이미지 서버 주소 그대로 (최적화 서버를 거치지 않음) */}
      <img
        src={url}
        alt={`${item.name} 제품 사진`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setBroken(url)}
        className="h-full w-full object-contain"
      />
    </span>
  ) : (
    <span
      role="img"
      aria-label={kind === "virtual" ? "체험용 가상 약 그림 (실제 제품 사진 아님)" : "약 기본 아이콘 (제품 사진 없음)"}
      data-drug-visual={kind === "official" && info === undefined ? "loading" : kind}
      className={cn(
        "relative flex shrink-0 items-center justify-center border",
        kind === "virtual" ? "border-lavender-100 bg-lavender-50 text-lavender-700" : "border-brand-100 bg-brand-50 text-brand-700",
        BOX[size],
      )}
    >
      <Pill className={ICON[size]} strokeWidth={1.8} aria-hidden />
      {kind === "virtual" && size !== "xs" && (
        <span aria-hidden className="absolute -right-1 -bottom-1 rounded-full border border-white bg-lavender-100 px-1.5 text-[0.62rem] leading-4 font-bold text-lavender-700">
          체험
        </span>
      )}
    </span>
  );

  if (!showCaption) return <span className={cn("inline-flex", className)}>{box}</span>;
  return (
    <figure className={cn("flex flex-col items-center gap-1.5", className)}>
      {box}
      <figcaption className="max-w-[10rem] text-center text-[0.72rem] leading-snug break-keep text-ink-soft">
        {url && info
          ? `사진 출처: ${IMAGE_SOURCE_TEXT[info.source]}`
          : kind === "virtual"
            ? "체험용 가상 약이에요. 실제 제품 사진이 아니에요."
            : kind === "manual"
              ? "직접 입력한 약이라 제품 사진을 연결하지 않아요."
              : info === undefined
                ? "제품 사진을 확인하고 있어요…"
                : "식약처에 등록된 제품 사진이 없어요."}
      </figcaption>
    </figure>
  );
}
