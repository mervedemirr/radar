const fs = require('fs');
const path = 'C:/Users/demir/OneDrive/Desktop/Çalışmalarım/radar/src/components/AuthDashboard.tsx';
let content = fs.readFileSync(path, 'utf8');

// Normalize line endings to LF for reliable replacements, then restore CRLF at the end
const usesCRLF = content.includes('\r\n');
content = content.split('\r\n').join('\n');

function insertAfter(needle, insert) {
  const idx = content.indexOf(needle);
  if (idx === -1) throw new Error('Needle not found: ' + needle.slice(0, 60));
  content = content.slice(0, idx + needle.length) + insert + content.slice(idx + needle.length);
}

function removeBetween(startNeedle, endNeedle) {
  const startIdx = content.indexOf(startNeedle);
  const endIdx = content.indexOf(endNeedle, startIdx);
  if (startIdx === -1 || endIdx === -1) throw new Error('Remove between not found');
  content = content.slice(0, startIdx) + content.slice(endIdx + endNeedle.length);
}

// 1. Props: add visitedIds
insertAfter('  applications: ApplicationTracking[];\n', '  visitedIds: string[];\n');

// 2. Export default destructuring: add visitedIds
insertAfter('  applications,\n', '  visitedIds,\n');

// 3. TABS: remove firsatlar line
removeBetween("const TABS: TabMeta[] = [\n", "  { key: 'firsatlar', label: 'Fırsatlar', icon: Sparkles },\n");

// 4. TABS: rename Başvurularım -> Aktivitelerim
content = content.replace("label: 'Başvurularım'", "label: 'Aktivitelerim'");

// 5. tabSubtitle: remove firsatlar line
removeBetween("  const tabSubtitle: Record<DashTab, string> = {\n", "    firsatlar: 'Canın sıkıldığında bir göz at — sosyal fırsat akışı',\n");

// 6. tabSubtitle: rename basvurularim subtitle
content = content.replace("basvurularim: 'Profil özeti ve takip ettiğin fırsatlar',", "basvurularim: 'Ziyaret ettiğin ve kaydettiğin fırsatlar',");

// 7. Add activityItems useMemo after trackedOpps block
const trackedOppsEnd = `    [applications, opportunities],
  );`;
const activityItemsBlock = `    [applications, opportunities],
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

const trackedOppsEndIdx = content.indexOf(trackedOppsEnd);
if (trackedOppsEndIdx === -1) throw new Error('trackedOpps end not found');
content = content.slice(0, trackedOppsEndIdx + trackedOppsEnd.length) + activityItemsBlock.slice(trackedOppsEnd.length) + content.slice(trackedOppsEndIdx + trackedOppsEnd.length);

// 8. Remove firsatlar render block
const firsatlarStart = content.indexOf("{activeTab === 'firsatlar' && (");
const basvurularimStart = content.indexOf("{activeTab === 'basvurularim' && (");
if (firsatlarStart !== -1 && basvurularimStart !== -1 && firsatlarStart < basvurularimStart) {
  content = content.slice(0, firsatlarStart) + content.slice(basvurularimStart);
}

// Restore line endings
if (usesCRLF) content = content.split('\n').join('\r\n');

fs.writeFileSync(path, content, 'utf8');
console.log('AuthDashboard fixed');
