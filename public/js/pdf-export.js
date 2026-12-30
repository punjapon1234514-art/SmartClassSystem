/* ตัวสร้างเอกสารราชการ A4 (ตรงตามแบบฟอร์ม มทร.สุวรรณภูมิ) + พิมพ์/Export PDF & CSV */
window.PdfExport = (function () {
  const THAI_MONTHS = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const THAI_DAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function parseThaiDate(dateStr) {
    if (!dateStr) return { day: '', month: '', year: '', weekday: '', short: '' };
    const clean = String(dateStr).slice(0, 10);
    const parts = clean.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
      return { day: '', month: '', year: '', weekday: '', short: '' };
    }
    const [y, m, d] = parts;
    const dt = new Date(y, m - 1, d);
    const beYear = y + 543;
    return {
      day: String(d),
      month: THAI_MONTHS[m - 1] || '',
      year: String(beYear),
      weekday: THAI_DAYS[dt.getDay()] || '',
      short: `${d}/${m}/${beYear}`
    };
  }

  function checkbox(checked, first = false) {
    return `<span class="doc-checkbox ${first ? 'first' : ''}">${checked ? '✓' : '&nbsp;'}</span>`;
  }

  function buildBlockTable(blockDate, items) {
    const dt = parseThaiDate(blockDate);
    const padded = [...items];
    while (padded.length < 3) padded.push({});

    const rowsHtml = padded.map((it) => {
      const mkDate = it.makeup_date ? parseThaiDate(it.makeup_date).short : '';
      return `
        <tr>
          <td>${esc(it.section_code || '')}</td>
          <td>${esc(it.room_code || '')}</td>
          <td>${esc(it.original_time || '')}</td>
          <td>${it.original_hours ? esc(it.original_hours) : ''}</td>
          <td class="course-cell">${esc(it.course_name || '')}</td>
          <td>${esc(it.substitute_name || '')}</td>
          <td>${esc(it.substitute_signature || '')}</td>
          <td>${esc(mkDate)}</td>
          <td>${esc(it.makeup_time || '')}</td>
          <td>${it.makeup_hours ? esc(it.makeup_hours) : ''}</td>
          <td>${esc(it.makeup_room_code || '')}</td>
        </tr>
      `;
    }).join('');

    return `
      <div class="doc-block-date-line">
        วัน<span class="doc-dotted w-md">${esc(dt.weekday)}</span>
        ที่<span class="doc-dotted w-sm">${esc(dt.day)}</span>
        เดือน<span class="doc-dotted w-md">${esc(dt.month)}</span>
        พ.ศ.<span class="doc-dotted w-sm">${esc(dt.year)}</span>
      </div>
      <table class="official-table">
        <colgroup>
          <col style="width:8%">
          <col style="width:8%">
          <col style="width:9%">
          <col style="width:6.5%">
          <col style="width:20%">
          <col style="width:12%">
          <col style="width:7.5%">
          <col style="width:8.5%">
          <col style="width:8.5%">
          <col style="width:5.5%">
          <col style="width:6.5%">
        </colgroup>
        <thead>
          <tr>
            <th rowspan="2">Sec.</th>
            <th rowspan="2">ห้องเรียน</th>
            <th rowspan="2">เวลา<br>สอน</th>
            <th rowspan="2">จำนวน ชม.<br>สอน</th>
            <th rowspan="2">ชื่อวิชา</th>
            <th colspan="2">ผู้สอนแทน/ชดเชย</th>
            <th colspan="4">ผู้ขอแลกจะสอน</th>
          </tr>
          <tr>
            <th>ชื่อ</th>
            <th>ลายเซ็น</th>
            <th>วัน/เดือน/ปี</th>
            <th>เวลา<br>สอน</th>
            <th>จำนวน<br>ชม. สอน</th>
            <th>ห้องเรียน</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `;
  }

  function buildOfficialFormHtml(req, settings = {}) {
    const s = {
      university_name: settings.university_name || 'มหาวิทยาลัยเทคโนโลยีราชมงคลสุวรรณภูมิ',
      doc_title: settings.doc_title || 'เอกสารแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย',
      recipient_title: req.recipient_title || settings.recipient_title || 'รองคณบดีด้านวิชาการและวิจัย คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ',
      vice_dean_name: req.vice_dean_name || settings.vice_dean_name || 'นางสาวอโณทัย ทิพเนตร',
      vice_dean_position: settings.vice_dean_position || 'รองคณบดี'
    };

    const docDt = parseThaiDate(req.doc_date);
    const deptHeadDt = parseThaiDate(req.dept_head_approved_date);
    const deanDt = parseThaiDate(req.vice_dean_approved_date);
    const fullName = `${req.requester_prefix || ''}${req.requester_name || ''}`.trim();
    const lv = req.education_level || '';
    const dlv = req.detail_level || lv;
    const isSub = req.request_type === 'substitute';
    const isTrip = req.request_type === 'official_trip';
    const isCancel = req.request_type === 'cancel_reason';

    const items = Array.isArray(req.items) ? req.items : [];
    const block1Items = items.filter((i) => Number(i.block_index) !== 2);
    const block2Items = items.filter((i) => Number(i.block_index) === 2);

    return `
      <div class="official-a4-sheet" id="officialA4Sheet">
        ${req.doc_no ? `<div class="doc-docno-tag">เลขที่เอกสาร: ${esc(req.doc_no)}</div>` : ''}
        <div class="doc-header-block">
          <div class="doc-title">${esc(s.doc_title)}</div>
          <div class="doc-university">${esc(s.university_name)}</div>
        </div>

        <div class="doc-date-row">
          วันที่<span class="doc-dotted w-sm">${esc(docDt.day)}</span>
          เดือน<span class="doc-dotted w-md">${esc(docDt.month)}</span>
          พ.ศ.<span class="doc-dotted w-sm">${esc(docDt.year)}</span>
        </div>

        <div class="doc-line">
          <strong>เรียน</strong> &nbsp;${esc(s.recipient_title)}
        </div>

        <div class="doc-line doc-indent">
          ข้าพเจ้า นาย/นาง/นางสาว<span class="doc-dotted left w-xl">${esc(fullName)}</span>มีความประสงค์ขออนุญาต
        </div>

        <div class="doc-line doc-indent">
          ระดับ
          ${checkbox(lv === 'ปวช.')} ปวช.
          ${checkbox(lv === 'ปวส.')} ปวส.
          ${checkbox(lv === 'ปริญญาตรี ภาคปกติ')} ปริญญาตรี ภาคปกติ
          ${checkbox(lv === 'ปริญญาตรี ภาคสมทบ')} ปริญญาตรี ภาคสมทบ
        </div>

        <div class="doc-line doc-indent">
          ${checkbox(isSub, true)} จัดสอนแทนเนื่องจาก นาย/นาง/นางสาว<span class="doc-dotted left w-lg">${esc(isSub ? req.leave_person_name : '')}</span>ลาหยุดราชการจำนวน<span class="doc-dotted w-sm">${esc(isSub && req.leave_days ? req.leave_days : '')}</span>วัน
        </div>

        <div class="doc-line doc-indent">
          ${checkbox(isTrip, true)} แลกชั่วโมงสอน/สอนชดเชย เนื่องจากไปราชการ
        </div>
        <div class="doc-line doc-indent-2">
          เรื่อง<span class="doc-dotted left" style="min-width:310px;">${esc(isTrip ? req.trip_topic : '')}</span>(แนบหลักฐาน${isTrip && req.trip_evidence_note ? `: ${esc(req.trip_evidence_note)}` : ''})
        </div>
        <div class="doc-line doc-indent-2">
          สถานที่<span class="doc-dotted left" style="min-width:315px;">${esc(isTrip ? req.trip_location : '')}</span>จำนวน<span class="doc-dotted w-sm">${esc(isTrip && req.trip_days ? req.trip_days : '')}</span>วัน
        </div>

        <div class="doc-line doc-indent">
          ${checkbox(isCancel, true)} เนื่องจากได้งดสอนเพราะมีเหตุจำเป็น ไม่สามารถแลกชั่วโมงสอนได้ตามที่กำหนดในตารางสอนปริญญาตรี
          <div style="margin-top:2px;">
            ภาคสมทบ (ระบุเหตุจำเป็น)<span class="doc-dotted left" style="min-width:405px;">${esc(isCancel ? req.cancel_reason_text : '')}</span>
          </div>
        </div>

        <div class="doc-line doc-indent" style="margin-top:10px;">
          จึงเรียนมาเพื่อโปรดอนุญาต
        </div>

        <div class="doc-signature-requester">
          ลงชื่อ<span class="doc-dotted w-lg">${esc(fullName ? `(${fullName})` : '')}</span>ผู้ขอแลกชั่วโมง/จัดสอนแทน/สอนชดเชย
        </div>

        <div class="doc-detail-heading">
          รายละเอียด &nbsp;ระดับ
          ${checkbox(dlv === 'ปวช.')} ปวช.
          ${checkbox(dlv === 'ปวส.')} ปวส.
          ${checkbox(dlv === 'ปริญญาตรี ภาคปกติ')} ปริญญาตรี ภาคปกติ
          ${checkbox(dlv === 'ปริญญาตรี ภาคสมทบ')} ปริญญาตรี ภาคสมทบ
        </div>

        ${buildBlockTable(req.block1_date, block1Items)}
        ${buildBlockTable(req.block2_date, block2Items)}

        <div class="doc-approval-section">
          <div class="doc-approval-title">เห็นสมควรอนุญาต</div>
          <div>
            ลงชื่อ<span class="doc-dotted w-lg">&nbsp;</span>หัวหน้าสาขาวิชา<span class="doc-dotted w-lg">${esc(req.dept_head_name || '')}</span>(<span class="doc-dotted w-sm">${esc(deptHeadDt.day || '')}</span>/<span class="doc-dotted w-sm">${esc(deptHeadDt.month ? deptHeadDt.short.split('/')[1] : '')}</span>/<span class="doc-dotted w-sm">${esc(deptHeadDt.year || '')}</span>)
          </div>
          <div>
            ลงชื่อ<span class="doc-dotted w-lg">&nbsp;</span>${esc(s.vice_dean_position)}
          </div>
          <div style="padding-left:38px;">
            (${esc(s.vice_dean_name)}) &nbsp;&nbsp;<span class="doc-dotted w-sm">${esc(deanDt.day || '')}</span>/<span class="doc-dotted w-sm">${esc(deanDt.month ? deanDt.short.split('/')[1] : '')}</span>/<span class="doc-dotted w-sm">${esc(deanDt.year || '')}</span>
          </div>
        </div>

        <div class="doc-remarks">
          <div class="doc-remarks-label">หมายเหตุ</div>
          <ol>
            <li>การแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย ต้องยื่นล่วงหน้าก่อนวันทำการสอน ห้ามทำการแลกชั่วโมงย้อนหลัง</li>
            <li>หากมีการแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย ควรได้รับการอนุญาตก่อนวันทำการสอน</li>
            <li>กรณีมีการจัดสอนแทนต้องเป็นหัวหน้าสาขาวิชาเป็นผู้เขียนจัดสอนแทนเท่านั้น</li>
            <li>กรณีไปราชการ หรือวันหยุดนักขัตฤกษ์ ต้องยื่นเอกสารการแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย ก่อนล่วงหน้า</li>
          </ol>
        </div>
      </div>
    `;
  }

  function setPageOrientation(orientation) {
    let styleEl = document.getElementById('dynamicPageOrientation');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'dynamicPageOrientation';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@media print { @page { size: A4 ${orientation}; margin: 0; } }`;
  }

  function printHtml(html, orientation = 'portrait') {
    const container = document.getElementById('printContainer');
    container.innerHTML = html;
    setPageOrientation(orientation);
    setTimeout(() => {
      window.print();
    }, 120);
  }

  async function downloadPdfDirect(elementId, filename = 'makeup-teaching-form.pdf', orientation = 'portrait') {
    const target = document.getElementById(elementId);
    if (!target) throw new Error('ไม่พบตัวอย่างเอกสาร');
    if (typeof window.html2pdf !== 'function') {
      throw new Error('ไม่สามารถโหลดไลบรารี html2pdf ได้ (อาจไม่มีอินเทอร์เน็ต) กรุณาใช้ปุ่ม "พิมพ์ / บันทึกเป็น PDF" แทน ซึ่งคมชัดสูงสุด 100%');
    }
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const opt = {
      margin: 0,
      filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation }
    };
    await window.html2pdf().set(opt).from(target).save();
  }

  function buildReportPrintHtml(report, semesterLabel, settings = {}) {
    const typeLabel = {
      substitute: 'จัดสอนแทน',
      official_trip: 'ไปราชการ',
      cancel_reason: 'งดสอนเหตุจำเป็น (สมทบ)'
    };
    const statusLabel = {
      draft: 'ฉบับร่าง',
      submitted: 'รอพิจารณา',
      approved: 'อนุมัติแล้ว',
      rejected: 'ไม่อนุมัติ'
    };
    const rows = (report.requests || []).map((r, i) => {
      const hours = (r.items || []).reduce((acc, it) => acc + (Number(it.original_hours) || 0), 0);
      const courses = [...new Set((r.items || []).map((it) => it.course_name).filter(Boolean))].join(', ');
      return `
        <tr>
          <td style="text-align:center;">${i + 1}</td>
          <td style="text-align:center;">${esc(r.doc_no)}</td>
          <td style="text-align:center;">${esc(parseThaiDate(r.doc_date).short)}</td>
          <td>${esc(`${r.requester_prefix || ''}${r.requester_name || ''}`)}</td>
          <td style="text-align:center;">${esc(r.education_level)}</td>
          <td>${esc(typeLabel[r.request_type] || r.request_type)}</td>
          <td>${esc(courses || '-')}</td>
          <td style="text-align:center;">${hours}</td>
          <td style="text-align:center;">${esc(statusLabel[r.status] || r.status)}</td>
        </tr>
      `;
    }).join('');

    return `
      <div class="report-print-sheet" id="reportPrintSheet">
        <div class="report-print-header">
          <h2>รายงานสรุปผู้ขอแลกชั่วโมงสอน / จัดสอนแทน / สอนชดเชย</h2>
          <p>${esc(settings.faculty_name || 'คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ')} ${esc(settings.university_name || 'มหาวิทยาลัยเทคโนโลยีราชมงคลสุวรรณภูมิ')}</p>
          <p><strong>${esc(semesterLabel || 'ทุกภาคการศึกษา')}</strong> &nbsp;|&nbsp; รวมทั้งสิ้น ${report.totalRequests} คำขอ &nbsp;|&nbsp; รวม ${report.totalOriginalHours} ชั่วโมงสอน</p>
        </div>
        <table class="official-table" style="font-size:11.5px;">
          <thead>
            <tr>
              <th style="width:4%;">ลำดับ</th>
              <th style="width:11%;">เลขที่เอกสาร</th>
              <th style="width:9%;">วันที่ยื่น</th>
              <th style="width:16%;">อาจารย์ผู้ขอ</th>
              <th style="width:13%;">ระดับการศึกษา</th>
              <th style="width:13%;">ประเภทคำขอ</th>
              <th style="width:19%;">รายวิชา</th>
              <th style="width:6%;">ชม.</th>
              <th style="width:9%;">สถานะ</th>
            </tr>
          </thead>
          <tbody>
            ${rows || '<tr><td colspan="9" style="text-align:center;padding:18px;">ไม่พบข้อมูลคำขอในภาคการศึกษานี้</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  }

  function exportReportCsv(requests, semesterLabel) {
    const typeLabel = { substitute: 'จัดสอนแทน', official_trip: 'ไปราชการ', cancel_reason: 'งดสอนเหตุจำเป็น' };
    const statusLabel = { draft: 'ฉบับร่าง', submitted: 'รอพิจารณา', approved: 'อนุมัติแล้ว', rejected: 'ไม่อนุมัติ' };
    const header = ['เลขที่เอกสาร', 'ภาคการศึกษา', 'วันที่ยื่น', 'อาจารย์ผู้ขอ', 'ระดับการศึกษา', 'ประเภทคำขอ', 'รายวิชา', 'Sec.', 'จำนวนชั่วโมงเดิม', 'จำนวนชั่วโมงชดเชย', 'สถานะ', 'หมายเหตุ'];
    const lines = [header];
    (requests || []).forEach((r) => {
      const items = r.items || [];
      const origH = items.reduce((a, it) => a + (Number(it.original_hours) || 0), 0);
      const mkH = items.reduce((a, it) => a + (Number(it.makeup_hours) || 0), 0);
      const courses = [...new Set(items.map((it) => it.course_name).filter(Boolean))].join(' / ');
      const secs = [...new Set(items.map((it) => it.section_code).filter(Boolean))].join(' / ');
      lines.push([
        r.doc_no,
        r.semester ? r.semester.term_code : semesterLabel,
        parseThaiDate(r.doc_date).short,
        `${r.requester_prefix || ''}${r.requester_name || ''}`.trim(),
        r.education_level,
        typeLabel[r.request_type] || r.request_type,
        courses,
        secs,
        origH,
        mkH,
        statusLabel[r.status] || r.status,
        r.review_note || ''
      ]);
    });
    const csv = '\uFEFF' + lines.map((row) =>
      row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-makeup-${(semesterLabel || 'all').replace(/[\/\s]+/g, '-')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return {
    parseThaiDate,
    buildOfficialFormHtml,
    buildReportPrintHtml,
    printHtml,
    downloadPdfDirect,
    exportReportCsv
  };
})();
