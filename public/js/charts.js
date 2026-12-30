/* ตัวช่วยแสดงกราฟแนวนอนและโดนัทด้วย SVG (เบา เร็ว คมชัด สีกรมท่า-ทอง) */
window.Charts = {
  renderBars(containerEl, items, emptyText = 'ยังไม่มีข้อมูล') {
    if (!containerEl) return;
    if (!items || items.length === 0) {
      containerEl.innerHTML = `<div class="empty-state">${emptyText}</div>`;
      return;
    }
    const maxVal = Math.max(...items.map((x) => Number(x.value) || 0), 1);
    containerEl.innerHTML = `
      <div class="chart-bars">
        ${items.map((it) => {
          const pct = Math.max(2, Math.round(((Number(it.value) || 0) / maxVal) * 100));
          const zeroPct = (Number(it.value) || 0) === 0 ? 0 : pct;
          return `
            <div class="bar-row">
              <div style="font-weight:500;color:#0F1E36;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${it.label}">${it.label}</div>
              <div class="bar-track"><div class="bar-fill ${it.colorClass || ''}" style="width:${zeroPct}%"></div></div>
              <div style="text-align:right;font-weight:700;color:#0B1F3A;">${it.value}${it.unit || ''}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  renderDonut(containerEl, segments) {
    if (!containerEl) return;
    const total = segments.reduce((acc, s) => acc + (Number(s.value) || 0), 0);
    if (total === 0) {
      containerEl.innerHTML = `<div class="empty-state">ยังไม่มีข้อมูลคำขอในช่วงเวลานี้</div>`;
      return;
    }
    const r = 56;
    const circ = 2 * Math.PI * r;
    let offset = 0;
    const circles = segments.map((s) => {
      const val = Number(s.value) || 0;
      const frac = val / total;
      const dash = frac * circ;
      const el = `<circle cx="75" cy="75" r="${r}" fill="transparent" stroke="${s.color}" stroke-width="22" stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 75 75)"/>`;
      offset += dash;
      return el;
    }).join('');

    containerEl.innerHTML = `
      <div style="display:flex;align-items:center;gap:22px;flex-wrap:wrap;justify-content:center;">
        <svg width="150" height="150" viewBox="0 0 150 150">
          <circle cx="75" cy="75" r="${r}" fill="transparent" stroke="#E8EEF7" stroke-width="22"/>
          ${circles}
          <text x="75" y="72" text-anchor="middle" font-family="Prompt, sans-serif" font-size="22" font-weight="700" fill="#0B1F3A">${total}</text>
          <text x="75" y="90" text-anchor="middle" font-family="Sarabun, sans-serif" font-size="11" fill="#64748B">คำขอทั้งหมด</text>
        </svg>
        <div style="display:flex;flex-direction:column;gap:8px;min-width:170px;">
          ${segments.map((s) => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:0.86rem;">
              <span style="display:inline-flex;align-items:center;gap:8px;">
                <span style="width:12px;height:12px;border-radius:3px;background:${s.color};display:inline-block;"></span>
                ${s.label}
              </span>
              <strong style="color:#0B1F3A;">${s.value} รายการ</strong>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
};
