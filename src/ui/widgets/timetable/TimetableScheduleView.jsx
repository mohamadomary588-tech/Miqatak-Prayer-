export function TimetableScheduleView({
  city,
  timetable,
  madhab,
  locale,
  includeSunnah,
  todayRowRef,
  todayCardRef,
  t,
}) {
  const locationLabel = [
    city.name[locale],
    city.admin1?.[locale],
    city.country[locale],
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-4">
      <div className="mq-print-only mb-3 border-b border-slate-300 pb-2 text-start">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-bold text-slate-900">
            {t("brand.name")} — {locationLabel}
          </h2>
          <span className="text-xs font-semibold text-slate-700">
            {timetable.gregorianMonthLabel} · {timetable.hijriSpanLabel}
          </span>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-600">
          {t("timetablePage.printMetaLabel")} ·{" "}
          {t(`methods.${timetable.resolvedMethod}`)} · {t(`madhabs.${madhab}`)}{" "}
          · {timetable.timeZone}
        </p>
      </div>

      {/* Desktop & Tablet Semantic Table (Always active in @media print) */}
      <div className="mq-print-table-shell hidden overflow-hidden rounded-3xl border border-border-subtle bg-surface md:block">
        <div className="overflow-x-auto">
          <table className="mq-print-table w-full border-collapse text-start text-sm">
            <caption className="sr-only">
              {t("timetablePage.tableCaption")} — {locationLabel},{" "}
              {timetable.gregorianMonthLabel}
            </caption>
            <thead>
              <tr className="border-b border-border-subtle bg-surface-elevated text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                <th scope="col" className="px-3.5 py-3 text-start">
                  {t("timetablePage.columns.date")}
                </th>
                <th scope="col" className="px-3 py-3 text-start">
                  {t("timetablePage.columns.day")}
                </th>
                <th scope="col" className="px-3 py-3 text-start">
                  {t("timetablePage.columns.hijri")}
                </th>
                <th scope="col" className="px-3 py-3 text-end">
                  {t("timetablePage.columns.fajr")}
                </th>
                <th scope="col" className="px-3 py-3 text-end">
                  {t("timetablePage.columns.sunrise")}
                </th>
                <th scope="col" className="px-3 py-3 text-end">
                  {t("timetablePage.columns.dhuhr")}
                </th>
                <th scope="col" className="px-3 py-3 text-end">
                  {t("timetablePage.columns.asr")}
                </th>
                <th scope="col" className="px-3 py-3 text-end">
                  {t("timetablePage.columns.maghrib")}
                </th>
                <th scope="col" className="px-3.5 py-3 text-end">
                  {t("timetablePage.columns.isha")}
                </th>
                {includeSunnah && (
                  <>
                    <th
                      scope="col"
                      className="px-3 py-3 text-end text-accent-gold"
                    >
                      {t("timetablePage.columns.middleOfNight")}
                    </th>
                    <th
                      scope="col"
                      className="px-3.5 py-3 text-end text-accent-emerald"
                    >
                      {t("timetablePage.columns.lastThird")}
                    </th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {timetable.rows.map((row) => (
                <tr
                  key={row.dateKey}
                  ref={row.isToday ? todayRowRef : undefined}
                  aria-current={row.isToday ? "date" : undefined}
                  className={`transition-colors ${
                    row.isToday
                      ? "mq-print-row-today bg-accent-gold/12 font-semibold"
                      : row.isFriday
                        ? "mq-print-row-friday bg-accent-emerald/6 hover:bg-accent-emerald/10"
                        : "hover:bg-surface-elevated/60"
                  }`}
                >
                  <td className="mq-tabular whitespace-nowrap px-3.5 py-2.5 font-semibold text-ink-primary">
                    <span className="inline-flex items-center gap-1.5">
                      <span>{row.gregorianShort}</span>
                      {row.isToday && (
                        <span className="mq-no-print rounded-full bg-accent-gold px-2 py-0.5 text-[10px] font-bold text-[#0b131e]">
                          {t("timetablePage.todayBadge")}
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-ink-secondary">
                    <span className="inline-flex items-center gap-1.5">
                      <span>{row.weekdayShort}</span>
                      {row.isFriday && (
                        <span className="mq-no-print rounded-full bg-accent-emerald/15 px-1.5 py-0.5 text-[10px] font-bold text-accent-emerald">
                          {t("timetablePage.jumuahBadge")}
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="mq-tabular whitespace-nowrap px-3 py-2.5 text-xs text-ink-muted">
                    {row.hijriCompact}
                  </td>
                  <td className="mq-tabular whitespace-nowrap px-3 py-2.5 text-end font-semibold text-ink-primary">
                    {row.formatted.fajr}
                  </td>
                  <td className="mq-tabular whitespace-nowrap px-3 py-2.5 text-end text-ink-muted">
                    {row.formatted.sunrise}
                  </td>
                  <td className="mq-tabular whitespace-nowrap px-3 py-2.5 text-end font-semibold text-ink-primary">
                    {row.formatted.dhuhr}
                  </td>
                  <td className="mq-tabular whitespace-nowrap px-3 py-2.5 text-end font-semibold text-ink-primary">
                    {row.formatted.asr}
                  </td>
                  <td className="mq-tabular whitespace-nowrap px-3 py-2.5 text-end font-semibold text-ink-primary">
                    {row.formatted.maghrib}
                  </td>
                  <td className="mq-tabular whitespace-nowrap px-3.5 py-2.5 text-end font-semibold text-ink-primary">
                    {row.formatted.isha}
                  </td>
                  {includeSunnah && (
                    <>
                      <td className="mq-tabular whitespace-nowrap px-3 py-2.5 text-end text-xs font-semibold text-accent-gold">
                        {row.formatted.middleOfTheNight}
                      </td>
                      <td className="mq-tabular whitespace-nowrap px-3.5 py-2.5 text-end text-xs font-semibold text-accent-emerald">
                        {row.formatted.lastThirdOfTheNight}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Narrow Mobile Stacked Cards (Hidden on md+ and @media print) */}
      <ol className="mq-no-print space-y-2.5 md:hidden">
        {timetable.rows.map((row) => (
          <li
            key={row.dateKey}
            ref={row.isToday ? todayCardRef : undefined}
            aria-current={row.isToday ? "date" : undefined}
            className={`rounded-2xl border p-3.5 ${
              row.isToday
                ? "border-accent-gold bg-accent-gold/10"
                : row.isFriday
                  ? "border-accent-emerald/35 bg-accent-emerald/6"
                  : "border-border-subtle bg-surface"
            }`}
          >
            <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-border-subtle pb-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mq-tabular text-sm font-bold text-ink-primary">
                  {row.gregorianShort}
                </span>
                <span className="text-xs font-medium text-ink-secondary">
                  ({row.weekdayShort})
                </span>
                {row.isToday && (
                  <span className="rounded-full bg-accent-gold px-2 py-0.5 text-[10px] font-bold text-[#0b131e]">
                    {t("timetablePage.todayBadge")}
                  </span>
                )}
                {row.isFriday && (
                  <span className="rounded-full bg-accent-emerald/15 px-2 py-0.5 text-[10px] font-bold text-accent-emerald">
                    {t("timetablePage.jumuahBadge")}
                  </span>
                )}
              </div>
              <span className="mq-tabular text-xs font-medium text-ink-muted">
                {row.hijriCompact}
              </span>
            </div>

            <dl className="grid grid-cols-3 gap-2 text-xs">
              {[
                { key: "fajr", val: row.formatted.fajr },
                { key: "sunrise", val: row.formatted.sunrise },
                { key: "dhuhr", val: row.formatted.dhuhr },
                { key: "asr", val: row.formatted.asr },
                { key: "maghrib", val: row.formatted.maghrib },
                { key: "isha", val: row.formatted.isha },
              ].map((item) => (
                <div
                  key={item.key}
                  className="rounded-xl border border-border-subtle bg-surface-elevated/60 px-2.5 py-1.5"
                >
                  <dt className="text-[10px] font-semibold text-ink-muted">
                    {t(`timetablePage.columns.${item.key}`)}
                  </dt>
                  <dd className="mq-tabular mt-0.5 font-bold text-ink-primary">
                    {item.val}
                  </dd>
                </div>
              ))}
            </dl>

            {includeSunnah && (
              <dl className="mt-2 grid grid-cols-2 gap-2 border-t border-border-subtle pt-2 text-xs">
                <div className="flex items-center justify-between gap-2 rounded-xl bg-surface-elevated/50 px-2.5 py-1.5">
                  <dt className="text-[10px] font-semibold text-ink-muted">
                    {t("timetablePage.columns.middleOfNight")}
                  </dt>
                  <dd className="mq-tabular font-bold text-accent-gold">
                    {row.formatted.middleOfTheNight}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl bg-surface-elevated/50 px-2.5 py-1.5">
                  <dt className="text-[10px] font-semibold text-ink-muted">
                    {t("timetablePage.columns.lastThird")}
                  </dt>
                  <dd className="mq-tabular font-bold text-accent-emerald">
                    {row.formatted.lastThirdOfTheNight}
                  </dd>
                </div>
              </dl>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
