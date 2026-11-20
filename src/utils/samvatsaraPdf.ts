import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { LocationPreset } from '../types/panchangam';
import { SamvatsaraDataset, SamvatsaraMaasamGroup } from './samvatsaraData';
import { formatLocalizedNazhigai, getTransliteratedSanskritVasara } from './language';
import { buildMultiYearSpecialsMap, getSpecialItemsForDay } from './specialObservances';

function cleanRashiLabel(raw: string): string {
  return raw.replace(/\s*\([^)]*\)/g, '').trim();
}

function buildRowDetailsText(
  row: SamvatsaraMaasamGroup['rows'][number],
  specialsByDate: Map<string, string[]>
): string {
  const p = row.panchangam;
  const tithiNa = formatLocalizedNazhigai(p.tithi.endTimeNazhigai, 'en');
  const nakNa = formatLocalizedNazhigai(p.nakshatra.endTimeNazhigai, 'en');
  const yogaNa = formatLocalizedNazhigai(p.yoga.endTimeNazhigai, 'en');
  const karanaNa = formatLocalizedNazhigai(p.karana.endTimeNazhigai, 'en');

  const sunRashi = `${cleanRashiLabel(p.positions.sunRashiNameSanskrit)} ${p.positions.sunDegreesInRashi.toFixed(1)}\u00B0`;
  const moonRashi = `${cleanRashiLabel(p.positions.moonRashiNameSanskrit)} ${p.positions.moonDegreesInRashi.toFixed(1)}\u00B0`;
  const specials = getSpecialItemsForDay(specialsByDate, p, 'en');

  const parts = [
    `Nakshatram: ${nakNa} (till ${p.nakshatra.endTime})`,
    `Tithi: ${tithiNa} (till ${p.tithi.endTime})`,
    `Yogam: ${p.yoga.nameSanskrit} (${yogaNa}, till ${p.yoga.endTime})`,
    `Karanam: ${p.karana.nameSanskrit} (${karanaNa}, till ${p.karana.endTime})`,
    `Surya Rashi: ${sunRashi}`,
    `Chandra Rashi: ${moonRashi}`,
    `Sunrise: ${p.times.sunrise}`,
    `Sunset: ${p.times.sunset}`,
    `Brahma Muhurtham: ${p.muhurtham.brahmaMuhurtham.start}-${p.muhurtham.brahmaMuhurtham.end}`,
    `Rahu Kalam: ${p.muhurtham.rahuKalam.start}-${p.muhurtham.rahuKalam.end}`,
    `Yama Gandam: ${p.muhurtham.yamaGandam.start}-${p.muhurtham.yamaGandam.end}`,
    `Gulika Kalam: ${p.muhurtham.gulikaKalam.start}-${p.muhurtham.gulikaKalam.end}`,
    `Abhijit Muhurtham: ${p.muhurtham.abhijitMuhurtham.start}-${p.muhurtham.abhijitMuhurtham.end}`,
  ];

  if (specials.length > 0) {
    parts.push(specials.join(' | '));
  }

  return parts.join(', ');
}

function drawMaasamPageChrome(
  doc: jsPDF,
  dataset: SamvatsaraDataset,
  maasam: SamvatsaraMaasamGroup,
  location: LocationPreset,
  totalMaasams: number
) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 18;

  const ayanams = Array.from(
    new Set(maasam.rows.map((r) => r.panchangam.ayanam.nameSanskrit))
  ).join(' / ');
  const rithus = Array.from(
    new Set(maasam.rows.map((r) => r.panchangam.rithu.nameSanskrit))
  ).join(' / ');

  // Top terracotta accent bar
  doc.setFillColor(217, 119, 87);
  doc.rect(marginX, 12, pageWidth - marginX * 2, 2.5, 'F');

  // Primary Title & Samvatsaram
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(44, 39, 35);
  doc.text(
    `Sri Vaishnava Panchangam - ${dataset.samvatsaraSanskrit} Samvatsaram (${dataset.startYear}-${dataset.endYear})`,
    marginX,
    24
  );

  // Right-aligned Location
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(92, 85, 78);
  doc.text(`Location: ${location.name}`, pageWidth - marginX, 24, {
    align: 'right',
  });

  // Maasam Subtitle Row
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(193, 95, 61);
  doc.text(
    `Maasam ${maasam.maasamNumber}/${totalMaasams}: ${maasam.nameSanskrit}`,
    marginX,
    36
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(74, 67, 61);
  doc.text(
    `${maasam.firstDateStr} to ${maasam.lastDateStr} (${maasam.rows.length} Days)  |  Ayanam: ${ayanams}  |  Rithu: ${rithus}`,
    pageWidth - marginX,
    36,
    { align: 'right' }
  );

  // Subtle divider line below header
  doc.setDrawColor(221, 213, 201);
  doc.setLineWidth(0.5);
  doc.line(marginX, 40, pageWidth - marginX, 40);

  // Footer
  const footerY = pageHeight - 10;
  doc.setDrawColor(232, 226, 217);
  doc.line(marginX, footerY - 8, pageWidth - marginX, footerY - 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(122, 113, 104);
  doc.text(
    `${dataset.samvatsaraSanskrit} Samvatsaram  |  ${maasam.nameSanskrit}  |  Calculated for ${location.name}`,
    marginX,
    footerY
  );
  doc.text(
    `Page ${maasam.maasamNumber} of ${totalMaasams}`,
    pageWidth - marginX,
    footerY,
    { align: 'right' }
  );
}

/**
 * Builds a Portrait Letter jsPDF document with strictly ONE page per Maasam.
 */
export function buildSamvatsaraPdfDoc(
  dataset: SamvatsaraDataset,
  location: LocationPreset
): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'letter',
    compress: true,
  });
  doc.setLineHeightFactor(1.08);

  const totalMaasams = dataset.maasams.length;
  const specialsByDate = buildMultiYearSpecialsMap(
    [dataset.startYear, dataset.endYear],
    location,
    'en'
  );

  dataset.maasams.forEach((maasam, index) => {
    if (index > 0) {
      doc.addPage('letter', 'portrait');
    }

    drawMaasamPageChrome(doc, dataset, maasam, location, totalMaasams);

    const bodyRows: Array<
      Array<string | { content: string; rowSpan?: number; colSpan?: number; styles?: Record<string, unknown> }>
    > = [];

    maasam.rows.forEach((row) => {
      bodyRows.push([
        {
          content: row.mmdd,
          rowSpan: 2,
          styles: { fontStyle: 'bold', halign: 'center', valign: 'middle' },
        },
        `${row.panchangam.solarMonth.nameSanskrit} ${row.panchangam.solarMonth.dayOfMonth}`,
        `${row.panchangam.nakshatra.nameSanskrit} / ${row.panchangam.tithi.paksha} ${row.panchangam.tithi.nameSanskrit}`,
        getTransliteratedSanskritVasara(row.dayOfWeek, 'en'),
      ]);
      bodyRows.push([
        {
          content: buildRowDetailsText(row, specialsByDate),
          colSpan: 3,
        },
      ]);
    });

    // Size typography cleanly for 29-32 day Maasams so each Maasam fits strictly on 1 Portrait Letter page
    const dayCount = maasam.rows.length;
    const bodyFontSize = dayCount >= 32 ? 4.85 : 5.0;
    const cellPadY = dayCount >= 32 ? 0.85 : 0.95;

    autoTable(doc, {
      startY: 44,
      margin: { top: 44, right: 16, bottom: 20, left: 16 },
      theme: 'grid',
      pageBreak: 'auto',
      rowPageBreak: 'avoid',
      showHead: 'firstPage',
      head: [
        [
          {
            content: 'Date',
            rowSpan: 2,
            styles: { valign: 'middle', halign: 'center' },
          },
          'Maasam Date',
          'Nakshathiram / Tithi',
          'Vasaram',
        ],
        [
          {
            content:
              'Nakshathiram & Tithi Nazhigai, Yogam, Karanam, Surya & Chandra Rashi, Sunrise & Sunset, Muhurtham & Kalam, Special Today',
            colSpan: 3,
            styles: {
              fontSize: 5.4,
              fontStyle: 'normal',
              fillColor: [250, 248, 244],
              textColor: [110, 100, 90],
              cellPadding: { top: 1.4, right: 2.2, bottom: 1.4, left: 2.2 },
            },
          },
        ],
      ],
      body: bodyRows as never,
      styles: {
        font: 'helvetica',
        fontSize: bodyFontSize,
        cellPadding: { top: cellPadY, right: 2.2, bottom: cellPadY, left: 2.2 },
        textColor: [38, 33, 29],
        lineColor: [226, 217, 204],
        lineWidth: 0.35,
        valign: 'top',
      },
      headStyles: {
        fillColor: [247, 244, 238],
        textColor: [92, 82, 72],
        fontStyle: 'bold',
        fontSize: 6.1,
        cellPadding: { top: 1.8, right: 2.2, bottom: 1.8, left: 2.2 },
      },
      columnStyles: {
        0: { cellWidth: 32, fontStyle: 'bold', halign: 'center' },
        1: { cellWidth: 182 },
        2: { cellWidth: 183 },
        3: { cellWidth: 183 },
      },
      didParseCell: (hookData) => {
        if (hookData.section === 'body') {
          const dayIndex = Math.floor(hookData.row.index / 2);
          const isSubRowOne = hookData.row.index % 2 === 0;
          const row = maasam.rows[dayIndex];

          const hasSpecial =
            row ? getSpecialItemsForDay(specialsByDate, row.panchangam, 'en').length > 0 : false;

          if (hasSpecial) {
            hookData.cell.styles.fillColor = [237, 247, 239];
          } else if (row && row.dayOfWeek === 0) {
            hookData.cell.styles.fillColor = [254, 245, 245];
          } else if (dayIndex % 2 === 1) {
            hookData.cell.styles.fillColor = [252, 250, 247];
          } else {
            hookData.cell.styles.fillColor = [255, 255, 255];
          }

          if (isSubRowOne && (hookData.column.index === 1 || hookData.column.index === 2)) {
            hookData.cell.styles.fontStyle = 'bold';
          }
          if (isSubRowOne && hookData.column.index === 3 && row && row.dayOfWeek === 0) {
            hookData.cell.styles.textColor = [153, 27, 27];
            hookData.cell.styles.fontStyle = 'bold';
          }
        }
      },
    });
  });

  return doc;
}

export function downloadSamvatsaraPdf(
  dataset: SamvatsaraDataset,
  location: LocationPreset
): void {
  const doc = buildSamvatsaraPdfDoc(dataset, location);
  const safeSamvatsara = dataset.samvatsaraSanskrit.replace(/[^A-Za-z0-9_-]+/g, '_');
  const safeLoc = location.name.split(',')[0].trim().replace(/[^A-Za-z0-9_-]+/g, '_');
  const filename = `Samvatsara_Panchangam_${safeSamvatsara}_${dataset.startYear}-${dataset.endYear}_${safeLoc}.pdf`;
  doc.save(filename);
}
