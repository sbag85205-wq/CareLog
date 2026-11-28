"use client";

import { ChevronDown, PackagePlus, RotateCcw, Search, SlidersHorizontal, Star, X } from "lucide-react";
import { useState } from "react";
import { MedicationsView } from "@/components/patient-db/MedicationsView";
import { PageTitle } from "@/components/patient-ui/AppShell";
import { BottleIcon, CloudMascot } from "@/components/patient-ui/illustrations";
import { ChipGroup, cn, Notice, PButton, PCard, Segmented, Switch } from "@/components/patient-ui/kit";
import type { DbSnapshot, SupabaseRepository } from "@/lib/repository/supabase";
import { CATEGORIES, categoryLabel } from "@/lib/rx/categories";
import {
  filterItems,
  filterPrescriptions,
  monthLabel,
  notesForItem,
  slashDate,
  usedDepartments,
  usedMonths,
  usedTags,
  type ItemRow,
  type RxFilter,
  type RxSnapshot,
  type UseState,
} from "@/lib/rx/model";
import type { RxStore } from "@/lib/rx/store";
import { medicationsOf } from "@/lib/selectors";
import type { Patient } from "@/types";
import { ItemDetail } from "./ItemDetail";
import { RxHistory } from "./RxHistory";
import { DrugImage } from "./DrugImage";
import { CategoryPills, KindPill, TagPills, VerifyPill } from "./RxParts";

export type RecordsView = "items" | "records";
export interface RecordsNav {
  view?: RecordsView;
  filter?: RxFilter;
  record?: string | null;
  item?: string | null;
}

const toggle = (list: string[], t: string) => (list.includes(t) ? list.filter((x) => x !== t) : [...list, t]);

/**
 * 나의 약 기록 — 예전에 먹었던 약을 다시 찾는 핵심 화면
 * 약별(제품 단위) · 처방/등록별(묶음 단위) 모두, 날짜·약 종류·진료과·경험 태그·★·제품명 조건을 함께 (AI 호출 없이 저장된 값만)
 */
export function MedRecordsView({
  snapshot,
  rx,
  rxStore,
  patient,
  repo,
  initial = {},
  notice,
  onRegister,
  onShare,
}: {
  snapshot: DbSnapshot;
  rx: RxSnapshot | null;
  rxStore: RxStore | null;
  patient: Patient;
  repo: SupabaseRepository;
  initial?: RecordsNav;
  notice?: string | null;
  onRegister: () => void;
  onShare: (prescriptionId: string) => void;
}) {
  const [view, setView] = useState<RecordsView>(initial.view ?? (initial.record ? "records" : "items"));
  const [f, setF] = useState<RxFilter>(initial.filter ?? {});
  const [record, setRecord] = useState<string | null>(initial.record ?? null);
  const [item, setItem] = useState<string | null>(initial.item ?? null);
  const set = (patch: Partial<RxFilter>) => setF((cur) => ({ ...cur, ...patch }));
  // 찾기 조건: 들어올 때마다 펼친 상태 (접으면 이 화면에 있는 동안만 접힘)
  const [filtersOpen, setFiltersOpen] = useState(true);
  const meds = medicationsOf(snapshot, patient.id);

  if (rx?.available && item) {
    const it = rx.items.find((i) => i.id === item);
    if (it)
      return (
        <ItemDetail
          key={it.id}
          item={it}
          snapshot={rx}
          store={rxStore}
          onBack={() => setItem(null)}
          onOpenRecord={(id) => {
            setItem(null);
            setRecord(id);
            setView("records");
          }}
        />
      );
  }

  const rows = rx?.available ? filterItems(rx, f) : [];
  const usedCats = rx?.available ? CATEGORIES.filter((c) => rx.items.some((i) => i.categories.includes(c.id))) : [];
  const recordCount = rx?.available ? filterPrescriptions(rx, f).length : 0;
  // 지금 걸려 있는 조건 (검색어 제외) — 하나씩 뺄 수 있는 칩
  const chips: { key: string; label: string; remove: () => void }[] = [];
  if (f.use && f.use !== "all")
    chips.push({ key: "use", label: f.use === "current" ? "지금 복용 중" : "과거 복용 기록", remove: () => set({ use: undefined }) });
  if (f.category) chips.push({ key: "cat", label: categoryLabel(f.category), remove: () => set({ category: undefined }) });
  if (f.department) chips.push({ key: "dept", label: f.department, remove: () => set({ department: undefined }) });
  if (f.month) chips.push({ key: "month", label: monthLabel(f.month), remove: () => set({ month: undefined }) });
  if (f.starredOnly) chips.push({ key: "star", label: "★ 보관만", remove: () => set({ starredOnly: undefined }) });
  for (const t of f.tags ?? []) chips.push({ key: `tag-${t}`, label: t, remove: () => set({ tags: (f.tags ?? []).filter((x) => x !== t) }) });

  return (
    <div className="space-y-5">
      <PageTitle
        title="나의 약 기록"
        sub="그때 먹었던 약을 날짜·종류·진료과·경험으로 다시 찾아요."
        action={
          <PButton size="md" icon={PackagePlus} onClick={onRegister}>
            약 등록하기
          </PButton>
        }
      />
      {rx && !rx.available && <Notice>{rx.message}</Notice>}
      {notice && (
        // 약 등록이 실제로 저장된 뒤에만 오는 안내(onSaved) — 기쁜 몽글은 장식, 문구는 그대로 읽힘
        <div className="flex items-center gap-3 rounded-[0.875rem] border border-mint-200/70 bg-mint-50 px-3 py-2.5">
          <CloudMascot variant="happy" animate className="w-[56px] shrink-0" />
          <p aria-live="polite" className="min-w-0 text-sm font-semibold text-mint-700">
            {notice}
          </p>
        </div>
      )}

      {rx?.available && (
        <>
          <label className="relative block">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-ink-soft" aria-hidden />
            <input
              value={f.query ?? ""}
              onChange={(e) => set({ query: e.target.value || undefined })}
              placeholder="기억나는 제품명·성분 일부"
              aria-label="제품명·성분으로 찾기"
              className="h-14 w-full rounded-[1.25rem] border border-line bg-white pr-11 pl-12 text-lg outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
            {f.query && (
              <button
                type="button"
                onClick={() => set({ query: undefined })}
                aria-label="검색어 지우기"
                className="absolute top-1/2 right-2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-soft hover:bg-ivory"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            )}
          </label>

          {/* 결과를 어떻게 볼지 (조건과 별개) */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="text-sm font-bold text-ink-soft" id="records-view-label">
              보는 방법
            </span>
            <Segmented
              ariaLabel="보는 방법"
              className="min-w-0 flex-1 sm:max-w-md"
              items={[
                { value: "items" as RecordsView, label: `약별로 ${rows.length}` },
                { value: "records" as RecordsView, label: `처방·등록별로 ${recordCount}` },
              ]}
              value={view}
              onChange={(v) => {
                setView(v);
                setRecord(null);
              }}
            />
          </div>

          {/* 찾기 조건 — 기본으로 펼침. 약 종류·경험이 핵심 분류, 나머지는 '더 좁히기' */}
          <PCard className="!p-4 sm:!p-5" aria-label="찾기 조건">
            <div className="flex items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-1.5 font-bold text-ink">
                <SlidersHorizontal className="h-4 w-4 text-brand-700" aria-hidden />
                찾기 조건
                {chips.length > 0 && <span className="rounded-full bg-brand-700 px-1.5 text-xs text-white">{chips.length}</span>}
              </h2>
              <button
                type="button"
                aria-expanded={filtersOpen}
                aria-controls="records-filters"
                onClick={() => setFiltersOpen((v) => !v)}
                className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
              >
                {filtersOpen ? "조건 접기" : "조건 펼치기"}
                <ChevronDown className={cn("h-4 w-4 transition-transform", filtersOpen && "rotate-180")} aria-hidden />
              </button>
            </div>

            {chips.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="적용한 조건">
                {chips.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={c.remove}
                    aria-label={`조건 빼기: ${c.label}`}
                    className="inline-flex min-h-9 items-center gap-1 rounded-full border border-brand-200 bg-white px-3 text-sm font-semibold text-brand-800 hover:bg-brand-50"
                  >
                    {c.label}
                    <X className="h-3.5 w-3.5" aria-hidden />
                  </button>
                ))}
                <PButton size="sm" variant="ghost" icon={RotateCcw} onClick={() => setF(f.query ? { query: f.query } : {})}>
                  조건 지우기
                </PButton>
              </div>
            )}

            <div id="records-filters" hidden={!filtersOpen} className="mt-4 space-y-4">
              <div className="grid gap-4 lg:grid-cols-2">
                <FilterGroup title="약 종류로 찾기" hint="등록한 약에 있는 종류만 보여요">
                  {usedCats.length > 0 ? (
                    <ChipGroup
                      ariaLabel="약 종류"
                      value={f.category ?? ""}
                      onChange={(v) => set({ category: v === f.category || !v ? undefined : v })}
                      options={[{ value: "", label: "전체" }, ...usedCats.map((c) => ({ value: c.id, label: c.label }))]}
                    />
                  ) : (
                    <p className="text-sm text-ink-soft">아직 분류된 약이 없어요.</p>
                  )}
                </FilterGroup>
                <FilterGroup title="경험으로 찾기" hint="여러 개를 고르면 모두 남긴 약만">
                  {usedTags(rx).length > 0 ? (
                    <ChipGroup
                      ariaLabel="복용 경험 태그"
                      value={f.tags ?? []}
                      onChange={(t) => set({ tags: toggle(f.tags ?? [], t) })}
                      options={usedTags(rx).map((t) => ({ value: t, label: t }))}
                    />
                  ) : (
                    <p className="text-sm text-ink-soft">복용 경험을 남기면 여기서 골라 찾을 수 있어요.</p>
                  )}
                </FilterGroup>
              </div>

              <div className="rounded-[1rem] bg-ivory/70 p-3 sm:p-4">
                <p className="mb-2.5 text-sm font-bold text-ink">더 좁히기</p>
                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <p className="mb-1.5 text-xs font-bold text-ink-soft">복용 상태</p>
                    <ChipGroup<UseState>
                      ariaLabel="복용 상태"
                      value={f.use ?? "all"}
                      onChange={(v) => set({ use: v })}
                      options={[
                        { value: "all", label: "전체 약" },
                        { value: "current", label: "지금 복용 중" },
                        { value: "past", label: "과거 복용 기록" },
                      ]}
                    />
                  </div>
                  {usedDepartments(rx).length > 0 && (
                    <div>
                      <p className="mb-1.5 text-xs font-bold text-ink-soft">진료과</p>
                      <ChipGroup
                        ariaLabel="진료과"
                        value={f.department ?? ""}
                        onChange={(d) => set({ department: d || undefined })}
                        options={[{ value: "", label: "전체" }, ...usedDepartments(rx).map((d) => ({ value: d, label: d }))]}
                      />
                    </div>
                  )}
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-bold text-ink-soft">날짜 · 기간</span>
                    <select
                      value={f.month ?? ""}
                      onChange={(e) => set({ month: e.target.value || undefined })}
                      aria-label="등록한 달"
                      className="h-12 w-full rounded-xl border border-line bg-white px-3 text-base"
                    >
                      <option value="">전체 기간</option>
                      {usedMonths(rx).map((m) => (
                        <option key={m} value={m}>
                          {monthLabel(m)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="flex items-end">
                    <Switch label="★ 보관한 약·기록만" checked={Boolean(f.starredOnly)} onChange={(v) => set({ starredOnly: v || undefined })} />
                  </div>
                </div>
              </div>
            </div>
          </PCard>
          {view === "items" ? (
            <section aria-label="찾은 약" className="space-y-2">
              <h2 className="px-1 text-sm font-bold text-ink-soft">찾은 약 · {rows.length}개</h2>
              {rows.length === 0 ? (
                <PCard tone="ivory" className="flex flex-col items-center gap-2 text-center">
                  {/* 불러온 뒤에만 여기 옴(rx.available). 기록 0개 = 기록장 몽글 / 조건 결과 없음 = 약병 */}
                  {rx.items.length ? <BottleIcon className="h-20 w-20" /> : <CloudMascot variant="notebook" className="w-[72px]" />}
                  <p className="text-ink-soft">
                    {rx.items.length
                      ? "조건에 맞는 약이 없어요. 조건을 줄여 보세요."
                      : "아직 등록한 약이 없어요. ‘약 등록하기’로 처방전이나 일반약을 등록해 보세요."}
                  </p>
                </PCard>
              ) : (
                <ul className="grid gap-2 lg:grid-cols-2">
                  {rows.map((r) => (
                    <li key={r.item.id}>
                      <ItemCard row={r} rx={rx} store={rxStore} onOpen={() => (setItem(r.item.id), window.scrollTo({ top: 0 }))} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : (
            <RxHistory
              key={record ?? "none"}
              snapshot={rx}
              store={rxStore}
              repo={repo}
              questions={snapshot.visitQuestions}
              initialSelected={record}
              filter={f}
              onOpenItem={(id) => (setItem(id), window.scrollTo({ top: 0 }))}
              onShare={onShare}
            />
          )}
        </>
      )}

      {/* 예전 방식 약 목록(보호자 공개용 약 포함)은 항상 열 수 있게 — 처음 쓰는 사람도 '약 직접 추가' 가능 */}
      <details className="rounded-[1.5rem] bg-ivory-deep px-4 py-3" open={!rx?.available}>
        <summary className="cursor-pointer font-semibold text-ink-soft">예전 방식으로 적어 둔 약 ({meds.length}개)</summary>
        <div className="mt-3">
          <MedicationsView
            medications={meds}
            patientId={patient.id}
            repo={repo}
            editable
            embedded
            title="직접 추가한 약"
            sub="처방전 없이 따로 적어 둔 약이에요."
          />
        </div>
      </details>
    </div>
  );
}

function ItemCard({ row: { item: i, prescription: p }, rx, store, onOpen }: { row: ItemRow; rx: RxSnapshot; store: RxStore | null; onOpen: () => void }) {
  const tags = [...new Set(notesForItem(rx, i).flatMap((n) => n.tags))];
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${i.name} · ${slashDate(p.prescribedOn)}`}
        className="flex w-full items-start gap-3 rounded-[1.25rem] border border-line bg-white p-4 pr-14 text-left transition hover:border-brand-300"
      >
        <DrugImage item={i} size="md" />
        <span className="block min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <KindPill p={p} />
          <VerifyPill item={i} />
          <span className="text-sm text-ink-soft">
            {slashDate(p.prescribedOn)}
            {p.kind === "prescription" && p.department && ` · ${p.department}`}
          </span>
          {i.active && <span className="text-xs font-bold text-brand-700">복용 중</span>}
        </span>
        <span className="mt-1 block text-lg font-bold break-words text-ink">{i.name}</span>
        {i.ingredients && <span className="block text-sm text-ink-soft">성분 {i.ingredients}</span>}
        <span className="mt-1.5 block">
          <CategoryPills item={i} />
        </span>
        {tags.length > 0 && (
          <span className="mt-1.5 block">
            <TagPills tags={tags.slice(0, 4)} small />
          </span>
        )}
        </span>
      </button>
      {store && (
        <button
          type="button"
          aria-pressed={i.starred}
          aria-label={`${i.name} ${i.starred ? "보관 해제" : "보관"}`}
          onClick={() => void store.updateItem(i.id, { starred: !i.starred })}
          className={cn(
            "absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-xl",
            i.starred ? "text-brand-700" : "text-ink-soft/60 hover:text-ink-soft",
          )}
        >
          <Star className="h-5 w-5" fill={i.starred ? "currentColor" : "none"} aria-hidden />
        </button>
      )}
    </div>
  );
}

/** 찾기 조건 묶음 제목 + 짧은 설명 */
function FilterGroup({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="mb-2 flex flex-wrap items-baseline gap-x-2 text-sm font-bold text-ink">
        {title}
        {hint && <span className="text-xs font-normal text-ink-soft">{hint}</span>}
      </p>
      {children}
    </div>
  );
}
