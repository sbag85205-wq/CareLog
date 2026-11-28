"use client";

import { CalendarDays, ChevronDown, PencilLine, Plus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageTitle } from "@/components/patient-ui/AppShell";
import { CloudMascot } from "@/components/patient-ui/illustrations";
import { Alert, CardHeading, cn, PButton, PCard, Segmented, SoftSheet, StatusPill } from "@/components/patient-ui/kit";
import { CONDITION_WORD, SLEEP_WORD } from "@/components/patient-ui/labels";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { addDays, formatDotDate, formatKoreanTime, formatLongKoreanDate, lastNDates } from "@/lib/date";
import { DIGESTION_LABEL, MEAL_INTAKE_LABEL } from "@/lib/labels";
import type { SupabaseRepository } from "@/lib/repository/supabase";
import { summarizeRecent } from "@/lib/visit-summary";
import type { HealthRecord, Patient } from "@/types";
import { PatientConditionForm } from "./PatientConditionForm";

/** 저장소가 불러오는 기간과 같음 (lib/repository/supabase.ts HISTORY_DAYS) — 이보다 이전 날짜는 기록·조회하지 않음 */
const WINDOW_DAYS = 90;
const RANGES = [7, 14, 30] as const;
type Range = (typeof RANGES)[number];
/** 컨디션(실선·초록) · 통증(점선·주황) — 색만으로 구분하지 않도록 선 모양·범례 글자 함께 */
const COND = "#1f8256";
const PAIN = "#b4532a";
const GRID = "#ece8de";
const AXIS = "#66706a";
const PAGE = 7;

/**
 * 내 컨디션 관리 — 날짜별 일상 컨디션·통증·증상 (약과 무관한 하루 기록)
 * 요약(기존 진료 준비의 '최근 2주 요약' 계산 그대로) · 컨디션/통증 그래프(7·14·30일, 미기록일은 빈칸) · 선택한 날 · 날짜별 목록
 * 척도는 DB 그대로: 컨디션 1~5, 통증 0~10
 */
export function ConditionView({ patient, records, today, repo }: { patient: Patient; records: HealthRecord[]; today: string; repo: SupabaseRepository }) {
  const [range, setRange] = useState<Range>(14);
  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
  const [selected, setSelected] = useState<string>(sorted[0]?.date ?? today);
  const [form, setForm] = useState<{ date: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<HealthRecord | null>(null);
  const [shown, setShown] = useState(PAGE);
  const detailRef = useRef<HTMLDivElement>(null);
  const byDate = new Map(records.map((r) => [r.date, r]));
  const s = summarizeRecent(records, range, today);
  const minDate = addDays(today, -(WINDOW_DAYS - 1));
  const select = (d: string, scroll = false) => {
    setSelected(d);
    if (scroll) requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };

  return (
    <div className="space-y-5">
      <PageTitle
        title="내 컨디션 관리"
        sub="매일의 몸 상태를 기록하고, 나의 컨디션 변화를 확인해요."
        action={
          <PButton size="md" icon={Plus} onClick={() => setForm({ date: today })}>
            컨디션 기록하기
          </PButton>
        }
      />

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="text-sm font-bold text-ink-soft">기간</span>
        <Segmented
          ariaLabel="기간 선택"
          className="min-w-0 flex-1 sm:max-w-xs"
          items={RANGES.map((r) => ({ value: r, label: `${r}일` }))}
          value={range}
          onChange={setRange}
        />
      </div>

      {records.length === 0 ? (
        <PCard tone="ivory" className="flex flex-col items-center gap-3 py-8 text-center" aria-label="컨디션 기록 없음">
          <CloudMascot variant="notebook" className="w-[84px]" />
          <p className="font-bold text-ink">아직 컨디션 기록이 없어요</p>
          <p className="text-sm text-ink-soft">오늘 몸 상태를 기록하면 여기서 변화를 그래프로 볼 수 있어요.</p>
          <PButton size="md" icon={Plus} onClick={() => setForm({ date: today })}>
            컨디션 기록하기
          </PButton>
        </PCard>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
          <div className="space-y-5">
            <SummaryCard s={s} range={range} today={today} />
            <ConditionPainChart byDate={byDate} today={today} range={range} selected={selected} onSelect={(d) => select(d, true)} />
          </div>
          <div className="space-y-5" ref={detailRef}>
            <DayCard
              date={selected}
              record={byDate.get(selected)}
              editable={selected >= minDate && selected <= today}
              onEdit={() => setForm({ date: selected })}
              onDelete={(r) => setConfirmDelete(r)}
            />
          </div>
        </div>
      )}

      {sorted.length > 0 && (
        <PCard aria-labelledby="cond-list-title">
          <CardHeading id="cond-list-title" title="날짜별 컨디션 기록" sub={`최신순 · 모두 ${sorted.length}일 (최근 ${WINDOW_DAYS}일)`} />
          <ul className="divide-y divide-line/80" aria-label="날짜별 컨디션 기록 목록">
            {sorted.slice(0, shown).map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => select(r.date, true)}
                  aria-current={r.date === selected ? "true" : undefined}
                  aria-label={`${formatLongKoreanDate(r.date, false)} 컨디션 ${r.condition}점 통증 ${r.pain}점`}
                  className={cn("w-full rounded-xl px-2 py-3 text-left transition hover:bg-ivory/80", r.date === selected && "bg-brand-50")}
                >
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="font-bold text-ink">{formatLongKoreanDate(r.date, false)}</span>
                    <span className="text-sm">
                      <span className="font-bold text-brand-700">
                        컨디션 {r.condition}점 · {CONDITION_WORD[r.condition]}
                      </span>
                      <span className="text-ink-soft"> · 통증 {r.pain}점</span>
                    </span>
                  </span>
                  {(r.symptoms.length > 0 || r.memo) && (
                    <span className="mt-1 block text-sm text-ink-soft">
                      {r.symptoms.length > 0 && `증상 ${r.symptoms.join(", ")}`}
                      {r.symptoms.length > 0 && r.memo && " · "}
                      {r.memo && <span className="line-clamp-1 inline">{r.memo}</span>}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
          {sorted.length > shown && (
            <button
              type="button"
              onClick={() => setShown((n) => n + PAGE)}
              className="mt-2 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
            >
              이전 기록 {Math.min(PAGE, sorted.length - shown)}일 더 보기
              <ChevronDown className="h-4 w-4" aria-hidden />
            </button>
          )}
        </PCard>
      )}

      <p className="px-1 text-xs text-ink-soft">
        약을 먹고 느낀 점은 ‘내 몸의 반응’에, 하루하루의 몸 상태는 여기에 기록해요. 앱은 의학적 판단을 하지 않아요.
      </p>

      <SoftSheet open={Boolean(form)} title="컨디션 기록하기" onClose={() => setForm(null)}>
        {form && (
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-[0.95rem] font-semibold text-ink">
                <CalendarDays className="h-4 w-4 text-brand-700" aria-hidden /> 기록 날짜
              </span>
              <input
                type="date"
                aria-label="기록 날짜"
                value={form.date}
                min={minDate}
                max={today}
                onChange={(e) => e.target.value && e.target.value >= minDate && e.target.value <= today && setForm({ date: e.target.value })}
                className="h-14 w-full rounded-[1rem] border border-line bg-white px-3 text-base text-ink"
              />
              <span className="mt-1 block text-xs text-ink-soft">
                {byDate.has(form.date) ? "이 날짜에 기록이 있어요. 저장하면 수정돼요." : `오늘부터 최근 ${WINDOW_DAYS}일 안의 날짜를 고를 수 있어요.`}
              </span>
            </label>
            <PatientConditionForm
              key={`${form.date}-${byDate.get(form.date)?.updatedAt ?? "new"}`}
              patientId={patient.id}
              date={form.date}
              mode={patient.careMode}
              existing={byDate.get(form.date)}
              onSaved={() => {
                setSelected(form.date);
                setForm(null);
              }}
            />
          </div>
        )}
      </SoftSheet>

      <DeleteSheet record={confirmDelete} repo={repo} onClose={() => setConfirmDelete(null)} />
    </div>
  );
}

/** 요약 — 진료 준비에 있던 '최근 2주 컨디션 요약'과 같은 계산(summarizeRecent), 기간만 선택 */
function SummaryCard({ s, range, today }: { s: ReturnType<typeof summarizeRecent>; range: Range; today: string }) {
  const items = [
    { label: "기록한 날", value: `${s.count}`, unit: `/ ${range}일` },
    { label: "평균 컨디션", value: s.avgCondition === "-" ? "—" : s.avgCondition, unit: "/ 5점" },
    { label: "평균 통증", value: s.avgPain === "-" ? "—" : s.avgPain, unit: "/ 10점" },
  ];
  return (
    <PCard tone="tint" aria-label={`최근 ${range}일 컨디션 요약`}>
      <p className="text-sm font-bold text-brand-800">
        최근 {range}일 요약 · {formatDotDate(addDays(today, -(range - 1)))} – {formatDotDate(today)}
      </p>
      <dl className="mt-3 grid grid-cols-3 gap-3">
        {items.map((it) => (
          <div key={it.label} className="min-w-0 rounded-[0.875rem] border border-white bg-white/80 px-2.5 py-2.5 sm:px-3">
            <dt className="text-xs font-semibold text-ink-soft">{it.label}</dt>
            <dd className="mt-0.5 text-lg font-extrabold whitespace-nowrap text-ink sm:text-xl">
              {it.value}
              <span className="ml-0.5 text-[0.7rem] font-medium text-ink-soft sm:ml-1 sm:text-xs">{it.unit}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-ink">
        <span className="font-semibold text-ink-soft">자주 기록한 증상 </span>
        {s.topSymptoms.length ? s.topSymptoms.map(([n, c]) => `${n} ${c}일`).join(" · ") : "없음"}
      </p>
      <p className="mt-1 text-xs text-ink-soft">기록하지 않은 날은 평균에서 빼요.</p>
    </PCard>
  );
}

/** 컨디션(1~5)·통증(0~10) 날짜별 선 — 미기록일은 0이 아니라 빈칸(선이 끊김), 점을 누르면 그날 기록 */
function ConditionPainChart({
  byDate,
  today,
  range,
  selected,
  onSelect,
}: {
  byDate: Map<string, HealthRecord>;
  today: string;
  range: Range;
  selected: string;
  onSelect: (date: string) => void;
}) {
  const dates = lastNDates(range, today);
  const data = dates.map((date) => ({ date, condition: byDate.get(date)?.condition ?? null, pain: byDate.get(date)?.pain ?? null }));
  const recorded = data.filter((d) => d.condition !== null).length;
  // 그래프 아무 곳(가장 가까운 날짜) 또는 점을 누르면 그날 — 기록 없는 날은 고르지 않음
  const pickDate = (date: unknown) => {
    const d = typeof date === "string" ? data.find((x) => x.date === date) : undefined;
    if (d && d.condition !== null) onSelect(d.date);
  };
  const pick = (e: unknown) => {
    const ev = e as { activeLabel?: unknown; activeIndex?: unknown; activeTooltipIndex?: unknown } | null;
    if (typeof ev?.activeLabel === "string") return pickDate(ev.activeLabel);
    const i = Number(ev?.activeIndex ?? ev?.activeTooltipIndex);
    if (Number.isInteger(i)) pickDate(data[i]?.date);
  };
  const onDot = (_: unknown, p: unknown) => pickDate((p as { payload?: { date?: string } } | undefined)?.payload?.date);
  const dot = (color: string, dashed?: boolean) => ({
    r: range === 30 ? 3 : 4.5,
    fill: dashed ? "#fff" : color,
    stroke: color,
    strokeWidth: 2,
    cursor: "pointer",
  });

  return (
    <PCard aria-labelledby="cond-chart-title">
      <CardHeading
        id="cond-chart-title"
        title="컨디션 변화"
        action={<span className="pt-1 text-sm whitespace-nowrap text-ink-soft">{`${formatDotDate(dates[0])} – ${formatDotDate(dates.at(-1)!)}`}</span>}
      />
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-hidden>
        <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
          <span className="h-0.5 w-5 rounded" style={{ background: COND }} /> 컨디션 (1~5점, 왼쪽)
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
          <span className="w-5 border-t-2 border-dashed" style={{ borderColor: PAIN }} /> 통증 (0~10점, 오른쪽)
        </span>
      </p>
      <figure className="mt-3">
        <figcaption className="sr-only">
          최근 {range}일 컨디션 점수(1~5점)와 통증 점수(0~10점) 선 그래프. 기록 {recorded}일, 기록하지 않은 날은 비어 있음. 날짜별 기록은 아래 목록에서도 볼 수 있어요.
        </figcaption>
        <div className="h-56 w-full sm:h-64" data-testid="condition-chart">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 0, bottom: 4, left: -24 }} onClick={pick} style={{ cursor: "pointer" }}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                interval={range === 7 ? 0 : range === 14 ? 1 : "preserveStartEnd"}
                minTickGap={8}
                height={40}
                tick={(p) => {
                  const value = String(p.payload.value);
                  const missing = !byDate.has(value);
                  return (
                    <g transform={`translate(${p.x},${p.y})`}>
                      <text textAnchor="middle" dy={12} fontSize={12} fill={value === selected ? COND : AXIS} fontWeight={value === selected ? 700 : 400}>
                        {Number(value.slice(8))}
                      </text>
                      {range !== 30 && missing && (
                        <text textAnchor="middle" dy={28} fontSize={11} fill={AXIS}>
                          —
                        </text>
                      )}
                    </g>
                  );
                }}
              />
              <YAxis yAxisId="c" domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: COND }} width={44} />
              <YAxis yAxisId="p" orientation="right" domain={[0, 10]} ticks={[0, 5, 10]} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: PAIN }} width={28} />
              <Tooltip
                cursor={{ stroke: "#c8dbcb", strokeWidth: 1 }}
                labelFormatter={(l) => formatLongKoreanDate(String(l), false)}
                formatter={(v, name) =>
                  v === null || v === undefined
                    ? ["기록 없음", name]
                    : name === "컨디션"
                      ? [`${v}점 · ${CONDITION_WORD[Number(v)]}`, name]
                      : [`${v}점`, name]
                }
                contentStyle={{ borderRadius: 14, borderColor: "#e5e1d6", fontSize: 13 }}
              />
              <Line
                yAxisId="c"
                type="linear"
                dataKey="condition"
                name="컨디션"
                stroke={COND}
                strokeWidth={2.5}
                dot={dot(COND)}
                activeDot={{ r: 7, fill: COND, stroke: "#fff", strokeWidth: 2, cursor: "pointer", onClick: onDot }}
                connectNulls={false}
                isAnimationActive={false}
              />
              <Line
                yAxisId="p"
                type="linear"
                dataKey="pain"
                name="통증"
                stroke={PAIN}
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={dot(PAIN, true)}
                activeDot={{ r: 6, fill: PAIN, stroke: "#fff", strokeWidth: 2, cursor: "pointer", onClick: onDot }}
                connectNulls={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-1 text-xs text-ink-soft">
          기록 {recorded}/{range}일 · 선이 끊긴 곳·‘—’는 기록하지 않은 날이에요 (0점이 아니에요). 점을 누르면 그날 기록을 볼 수 있어요.
        </p>
      </figure>
    </PCard>
  );
}

/** 선택한 날의 기록 — 수정·삭제 */
function DayCard({
  date,
  record: r,
  editable,
  onEdit,
  onDelete,
}: {
  date: string;
  record?: HealthRecord;
  editable: boolean;
  onEdit: () => void;
  onDelete: (r: HealthRecord) => void;
}) {
  return (
    <PCard aria-label="선택한 날의 컨디션 기록">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-ink">{formatLongKoreanDate(date, false)}</h2>
        {r ? <StatusPill check>기록 완료</StatusPill> : <StatusPill tone="ivory">기록 없음</StatusPill>}
      </div>
      {r ? (
        <>
          <p className="text-[1.75rem] leading-tight font-extrabold text-brand-700">
            {CONDITION_WORD[r.condition]} <span className="text-lg font-bold text-ink-soft">· 컨디션 {r.condition}/5</span>
          </p>
          <p className="mt-1 text-sm text-ink-soft">{formatKoreanTime(r.updatedAt)} 저장</p>
          <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
            <Stat label="통증" value={`${r.pain} / 10`} />
            <Stat label="피로" value={`${r.fatigue} / 5`} />
            <Stat label="수면" value={SLEEP_WORD[r.sleep]} />
          </dl>
          <p className="mt-3 text-sm text-ink-soft">
            식사 {MEAL_INTAKE_LABEL[r.mealIntake]} · 소화 {DIGESTION_LABEL[r.digestion]}
          </p>
          <p className="mt-1 text-sm text-ink">
            <span className="text-ink-soft">증상 </span>
            {r.symptoms.length ? r.symptoms.join(", ") : "없음"}
          </p>
          {r.memo && <p className="mt-3 rounded-2xl bg-ivory px-4 py-3 break-words text-ink">{r.memo}</p>}
        </>
      ) : (
        <p className="py-2 text-ink-soft">이 날은 아직 기록이 없어요.</p>
      )}
      {editable && (
        <div className="mt-5 flex flex-wrap gap-2">
          <PButton variant="secondary" className="flex-1" icon={r ? PencilLine : Plus} onClick={onEdit}>
            {r ? "이 날짜 기록 수정" : "이 날짜 기록하기"}
          </PButton>
          {r && (
            <PButton variant="ghost" icon={Trash2} onClick={() => onDelete(r)}>
              삭제
            </PButton>
          )}
        </div>
      )}
    </PCard>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-ivory px-3 py-2">
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd className="font-bold text-ink">{value}</dd>
    </div>
  );
}

function DeleteSheet({ record, repo, onClose }: { record: HealthRecord | null; repo: SupabaseRepository; onClose: () => void }) {
  const action = useAsyncAction();
  return (
    <SoftSheet open={Boolean(record)} title="컨디션 기록 삭제" onClose={onClose}>
      {record && (
        <div className="space-y-4">
          <p className="text-ink">
            <b>{formatLongKoreanDate(record.date, false)}</b> 기록(컨디션 {record.condition}점 · 통증 {record.pain}점)을 삭제할까요?
          </p>
          <p className="text-sm text-ink-soft">삭제하면 되돌릴 수 없어요. 그래프와 요약에서도 빠져요.</p>
          <Alert>{action.error}</Alert>
          <div className="flex gap-2">
            <PButton
              className="flex-1"
              icon={Trash2}
              disabled={action.pending}
              onClick={async () => {
                const r = await action.run(() => repo.deleteHealthRecord(record.id));
                if (r.ok) onClose();
              }}
            >
              {action.pending ? "삭제 중…" : "기록 삭제"}
            </PButton>
            <PButton variant="secondary" onClick={onClose}>
              취소
            </PButton>
          </div>
        </div>
      )}
    </SoftSheet>
  );
}
