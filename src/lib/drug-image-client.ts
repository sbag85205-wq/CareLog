"use client";

/**
 * 약 사진 주소 (브라우저) — /api/medications/image 에 품목기준코드만 보냄
 * - 같은 제품은 한 번만 묻고 기억 (화면 여러 곳에서 같은 사진)
 * - 데모(/demo)는 가상 함수(사진 없음)를 주입
 */
import { createContext, useContext, useEffect, useState } from "react";

export type DrugImageInfo = { url: string; source: "easy" | "grain" } | null;
export type DrugImageFn = (itemSeq: string) => Promise<DrugImageInfo>;

const memo = new Map<string, Promise<DrugImageInfo>>();

export const apiDrugImage: DrugImageFn = (itemSeq) => {
  const hit = memo.get(itemSeq);
  if (hit) return hit;
  const p = fetch("/api/medications/image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ itemSeq }),
    credentials: "same-origin",
  })
    .then((r) => r.json() as Promise<{ ok?: boolean; url?: string | null; source?: "easy" | "grain"; reason?: string }>)
    .then((r): DrugImageInfo => (r.ok && r.url && r.source ? { url: r.url, source: r.source } : null))
    .catch((): DrugImageInfo => null);
  memo.set(itemSeq, p);
  // 일시 오류(사진 없음이 아닌 실패)는 다음 화면에서 다시 물을 수 있게
  void p.then((v) => {
    if (v === null) setTimeout(() => memo.delete(itemSeq), 60_000);
  });
  return p;
};

/** 데모·테스트: 항상 사진 없음 */
export const noDrugImage: DrugImageFn = async () => null;

const Ctx = createContext<DrugImageFn>(apiDrugImage);
export const DrugImageProvider = Ctx.Provider;

/** itemSeq 가 있을 때만 조회. undefined = 확인 중, null = 사진 없음 */
export function useDrugImageUrl(itemSeq: string | null): DrugImageInfo | undefined {
  const fn = useContext(Ctx);
  const [state, setState] = useState<{ seq: string | null; value: DrugImageInfo | undefined }>({ seq: null, value: undefined });
  useEffect(() => {
    if (!itemSeq) return;
    let alive = true;
    void fn(itemSeq).then((v) => alive && setState({ seq: itemSeq, value: v }));
    return () => {
      alive = false;
    };
  }, [fn, itemSeq]);
  if (!itemSeq) return null;
  return state.seq === itemSeq ? state.value : undefined;
}
