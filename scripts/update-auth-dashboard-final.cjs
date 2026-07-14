const fs = require('fs');
const path = 'C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/src/components/AuthDashboard.tsx';
let content = fs.readFileSync(path, 'utf8');

const usesCRLF = content.includes('\r\n');
content = content.split('\r\n').join('\n');

function insertAfter(needle, insert) {
  const idx = content.indexOf(needle);
  if (idx === -1) throw new Error('Needle not found: ' + needle.slice(0, 60));
  content = content.slice(0, idx + needle.length) + insert + content.slice(idx + needle.length);
}

// 1. Props: add visitedIds
insertAfter('  applications: ApplicationTracking[];\n', '  visitedIds: string[];\n');

// 2. DashTab: remove firsatlar
content = content.replace(
  "type DashTab = 'firsatlar' | 'basvurularim' | 'hatirlaticilar' | 'istatistikler' | 'profil';",
  "type DashTab = 'basvurularim' | 'hatirlaticilar' | 'istatistikler' | 'profil';"
);

// 3. TABS: remove firsatlar line, rename label
content = content.replace("  { key: 'firsatlar', label: 'Fırsatlar', icon: Sparkles },\n", '');
content = content.replace("label: 'Başvurularım'", "label: 'Aktivitelerim'");

// 4. Destructuring: add visitedIds
insertAfter('  applications,\n', '  visitedIds,\n');

// 5. Default active tab
content = content.replace(
  "const [activeTab, setActiveTab] = useState<DashTab>('firsatlar');",
  "const [activeTab, setActiveTab] = useState<DashTab>('basvurularim');"
);

// 6. tabSubtitle: remove firsatlar, rename basvurularim
content = content.replace("    firsatlar: 'Canın sıkıldığında bir göz at — sosyal fırsat akışı',\n", '');
content = content.replace(
  "basvurularim: 'Profil özeti ve takip ettiğin fırsatlar',",
  "basvurularim: 'Ziyaret ettiğin ve kaydettiğin fırsatlar',"
);

// 7. Import calcFitScore
content = content.replace(
  "import { getDaysRemaining } from '../utils/scoring';",
  "import { getDaysRemaining, calcFitScore } from '../utils/scoring';"
);

// 8. Add activityItems useMemo after trackedOpps
const trackedOppsEnd = `    [applications, opportunities],
  );`;
const activityItemsBlock = `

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

const trackedOppsEndIdx = content.indexOf(trackedOppsEnd);
if (trackedOppsEndIdx === -1) throw new Error('trackedOpps end not found');
content = content.slice(0, trackedOppsEndIdx + trackedOppsEnd.length) + activityItemsBlock + content.slice(trackedOppsEndIdx + trackedOppsEnd.length);

// 9. Remove firsatlar render block
const firsatlarStart = content.indexOf("{activeTab === 'firsatlar' && (");
const basvurularimStart = content.indexOf("{activeTab === 'basvurularim' && (");
if (firsatlarStart !== -1 && basvurularimStart !== -1 && firsatlarStart < basvurularimStart) {
  content = content.slice(0, firsatlarStart) + content.slice(basvurularimStart);
}

// 10. Replace basvurularim section with Aktivitelerim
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

// 11. Remove firsatlar badge condition
content = content.replace("t.key === 'firsatlar' ? activeOppCount : t.key === 'basvurularim' ? trackedOpps.length : 0", "t.key === 'basvurularim' ? activityItems.length : 0");

// 12. Remove setActiveTab('firsatlar') button
content = content.replace("<button type=\"button\" onClick={() => setActiveTab('firsatlar')} className=\"lb-btn lb-btn-primary mt-4 !py-2\">Fırsatları gör <ArrowRight className=\"h-4 w-4\" /></button>", '');

if (usesCRLF) content = content.split('\n').join('\r\n');

fs.writeFileSync(path, content, 'utf8');
console.log('AuthDashboard updated successfully');

