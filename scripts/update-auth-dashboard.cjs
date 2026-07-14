const fs = require('fs');
const path = 'C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/src/components/AuthDashboard.tsx';
let content = fs.readFileSync(path, 'utf8');

// 1. Props: add visitedIds
content = content.replace(
  'interface AuthDashboardProps {\n  opportunities: Opportunity[];\n  applications: ApplicationTracking[];\n  onOpenCategory: (c: CategoryKey) => void;',
  'interface AuthDashboardProps {\n  opportunities: Opportunity[];\n  applications: ApplicationTracking[];\n  visitedIds: string[];\n  onOpenCategory: (c: CategoryKey) => void;'
);

// 2. DashTab: remove firsatlar
content = content.replace(
  "type DashTab = 'firsatlar' | 'basvurularim' | 'hatirlaticilar' | 'istatistikler' | 'profil';",
  "type DashTab = 'basvurularim' | 'hatirlaticilar' | 'istatistikler' | 'profil';"
);

// 3. TABS: remove firsatlar, rename basvurularim
content = content.replace(
  "const TABS: TabMeta[] = [\n  { key: 'firsatlar', label: 'Fırsatlar', icon: Sparkles },\n  { key: 'basvurularim', label: 'Başvurularım', icon: ClipboardList },",
  "const TABS: TabMeta[] = [\n  { key: 'basvurularim', label: 'Aktivitelerim', icon: ClipboardList },"
);

// 4. Destructuring: add visitedIds
content = content.replace(
  'export default function AuthDashboard({\n  opportunities,\n  applications,\n  onOpenCategory,',
  'export default function AuthDashboard({\n  opportunities,\n  applications,\n  visitedIds,\n  onOpenCategory,'
);

// 5. Default active tab
content = content.replace(
  "const [activeTab, setActiveTab] = useState<DashTab>('firsatlar');",
  "const [activeTab, setActiveTab] = useState<DashTab>('basvurularim');"
);

// 6. tabSubtitle
content = content.replace(
  "  const tabSubtitle: Record<DashTab, string> = {\n    firsatlar: 'Canın sıkıldığında bir göz at — sosyal fırsat akışı',\n    basvurularim: 'Profil özeti ve takip ettiğin fırsatlar',",
  "  const tabSubtitle: Record<DashTab, string> = {\n    basvurularim: 'Ziyaret ettiğin ve kaydettiğin fırsatlar',"
);

// 7. Import calcFitScore
content = content.replace(
  "import { getDaysRemaining } from '../utils/scoring';",
  "import { getDaysRemaining, calcFitScore } from '../utils/scoring';"
);

// 8. Add activityItems useMemo after trackedOpps
const trackedOppsBlock = `  const trackedOpps = useMemo(
    () =>
      applications
        .map((a) => {
          const opp = opportunities.find((o) => o.id === a.opportunityId);
          return opp ? { app: a, opp } : null;
        })
        .filter((x): x is { app: ApplicationTracking; opp: Opportunity } => x !== null)
        .sort((a, b) => getDaysRemaining(a.opp.deadline) - getDaysRemaining(b.opp.deadline)),
    [applications, opportunities],
  );`;

const activityItemsBlock = `  const trackedOpps = useMemo(
    () =>
      applications
        .map((a) => {
          const opp = opportunities.find((o) => o.id === a.opportunityId);
          return opp ? { app: a, opp } : null;
        })
        .filter((x): x is { app: ApplicationTracking; opp: Opportunity } => x !== null)
        .sort((a, b) => getDaysRemaining(a.opp.deadline) - getDaysRemaining(b.opp.deadline)),
    [applications, opportunities],
  );

  const activityItems = useMemo(() => {
    const map = new Map<string, { opp: Opportunity; saved: boolean; savedAt?: string; visitedAt?: string }>();
    const today = new Date().toISOString().split('T')[0];
    visitedIds.forEach((id, idx) => {
      const opp = opportunities.find((o) => o.id === id);
      if (opp && !map.has(id)) {
        const date = new Date();
        date.setDate(date.getDate() - idx);
        map.set(id, { opp, saved: false, visitedAt: date.toISOString().split('T')[0] });
      }
    });
    applications.filter((a) => a.status === 'saved').forEach((app) => {
      const opp = opportunities.find((o) => o.id === app.opportunityId);
      if (!opp) return;
      const existing = map.get(app.opportunityId);
      if (existing) {
        existing.saved = true;
        existing.savedAt = app.savedAt ?? today;
      } else {
        map.set(app.opportunityId, { opp, saved: true, savedAt: app.savedAt ?? today });
      }
    });
    return Array.from(map.values()).sort((a, b) => {
      const aDate = a.savedAt || a.visitedAt || today;
      const bDate = b.savedAt || b.visitedAt || today;
      return bDate.localeCompare(aDate);
    });
  }, [applications, opportunities, visitedIds]);`;

content = content.replace(trackedOppsBlock, activityItemsBlock);

// 9. Remove the entire firsatlar render block
const firsatlarStart = content.indexOf("{activeTab === 'firsatlar' && (");
const basvurularimStart = content.indexOf("{activeTab === 'basvurularim' && (");
if (firsatlarStart !== -1 && basvurularimStart !== -1 && firsatlarStart < basvurularimStart) {
  content = content.slice(0, firsatlarStart) + content.slice(basvurularimStart);
}

// 10. Replace basvurularim section
const sectionStartMarker = '{/* Başvurularım — takip edilen fırsatlar */}';
const sectionStart = content.indexOf(sectionStartMarker);
if (sectionStart !== -1) {
  const sectionEnd = content.indexOf('</section>', sectionStart) + '</section>'.length;
  const newSection = `{/* Aktivitelerim — ziyaret edilen ve kaydedilen fırsatlar */}
                  <section>
                    <div className="lb-dash-section-head">
                      <h2 className="lb-dash-section-title">Aktivitelerim</h2>
                      <span className="text-xs font-semibold lb-muted">{activityItems.length} fırsat</span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div className="rounded-[12px] bg-[var(--lb-surface-tint)] p-3 text-center">
                        <p className="display-font text-xl font-bold lb-ink">{visitedIds.length}</p>
                        <p className="text-[0.65rem] font-semibold uppercase tracking-wide lb-muted">Ziyaret Edilen</p>
                      </div>
                      <div className="rounded-[12px] bg-[var(--lb-surface-tint)] p-3 text-center">
                        <p className="display-font text-xl font-bold text-[var(--lb-emerald)]">{statusCounts.saved}</p>
                        <p className="text-[0.65rem] font-semibold uppercase tracking-wide lb-muted">Kaydedilen</p>
                      </div>
                    </div>
                    <div className="mt-3 space-y-3">
                      {activityItems.length === 0 ? (
                        <div className="lb-dash-empty">
                          <p className="lb-dash-empty-title">Henüz aktiviten yok.</p>
                          <p className="lb-dash-empty-sub">Fırsatları keşfet, detaylarına göz at ve ilgini çekenleri kaydet.</p>
                        </div>
                      ) : (
                        activityItems.map(({ opp, saved, visitedAt, savedAt }) => {
                          const days = getDaysRemaining(opp.deadline);
                          const fitScore = calcFitScore(memberProfile ?? undefined, opp);
                          return (
                            <div key={opp.id} className="lb-card group p-4 transition hover:-translate-y-0.5 hover:shadow-[var(--lb-shadow-lg)]">
                              <div className="flex items-start justify-between gap-3">
                                <button type="button" onClick={() => onViewOpportunity(opp)} className="min-w-0 flex-1 text-left">
                                  <p className="lb-dash-row-title group-hover:text-[var(--lb-emerald)] transition-colors">{opp.title}</p>
                                  <p className="lb-dash-row-sub">
                                    <span>{opp.company}</span>
                                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{opp.location}</span>
                                  </p>
                                </button>
                                <span className={\`lb-pill \${urgencyPill(days)} !py-0.5\`}>{days < 0 ? 'doldu' : \`\${days}g\`}</span>
                              </div>
                              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                                <span className="rounded-full border border-[var(--lb-stroke)] bg-[var(--lb-surface-tint)] px-2 py-0.5 font-semibold lb-ink">{INTEREST_LABELS[opp.category] ?? opp.category}</span>
                                {saved && <span className="inline-flex items-center gap-1 rounded-full bg-[rgba(15,169,104,0.08)] px-2 py-0.5 font-semibold text-[var(--lb-emerald)]"><Bookmark className="h-3 w-3" /> Kaydedildi</span>}
                                <span className="inline-flex items-center gap-1 rounded-full bg-[rgba(15,169,104,0.08)] px-2 py-0.5 font-semibold text-[var(--lb-emerald)]"><Radar className="h-3 w-3" /> Uyum %{fitScore}</span>
                              </div>
                              <p className="mt-2 text-[0.7rem] font-semibold lb-muted">
                                {savedAt ? \`Kaydedilme: \${savedAt}\` : visitedAt ? \`Son ziyaret: \${visitedAt}\` : 'Yakın zamanda görüntülendi'}
                              </p>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </section>`;
  content = content.slice(0, sectionStart) + newSection + content.slice(sectionEnd);
}

fs.writeFileSync(path, content, 'utf8');
console.log('AuthDashboard updated');

