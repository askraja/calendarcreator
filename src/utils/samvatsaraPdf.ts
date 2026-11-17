import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { LocationPreset } from '../types/panchangam';
import { SamvatsaraDataset, SamvatsaraMaasamGroup } from './samvatsaraData';
import { formatLocalizedNazhigai } from './language';

function cleanRashiLabel(raw: string): string {
  return raw.replace(/\s*\([^)]*\)/g, '').trim();
}

function buildRowDetailsText(
  row: SamvatsaraMaasamGroup['rows'][number]
): string {
  const p = row.panchangam;
  const tithiNa = formatLocalizedNazhigai(p.tithi.endTimeNazhigai, 'en');
  const nakNa = formatLocalizedNazhigai(p.nakshatra.endTimeNazhigai, 'en');
  const yogaNa = formatLocalizedNazhigai(p.yoga.endTimeNazhigai, 'en');
  const karanaNa = formatLocalizedNazhigai(p.karana.endTimeNazhigai, 'en');

  const sunRashi = `${cleanRashiLabel(p.positions.sunRashiNameSanskrit)} ${p.positions.sunDegreesInRashi.toFixed(1)}\u00B0`;
  const moonRashi = `${cleanRashiLabel(p.positions.moonRashiNameSanskrit)} ${p.positions.moonDegreesInRashi.toFixed(1)}\u00B0`;

  return [
    `Tithi: ${p.tithi.paksha} ${p.tithi.nameSanskrit} (${tithiNa}, till ${p.tithi.endTime})`,
    `Nakshatram: ${p.nakshatra.nameSanskrit} (${nakNa}, till ${p.nakshatra.endTime})`,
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
  ].join(', ');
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

  dataset.maasams.forEach((maasam, index) => {
    if (index > 0) {
      doc.addPage('letter', 'portrait');
    }

    drawMaasamPageChrome(doc, dataset, maasam, location, totalMaasams);

    const bodyRows = maasam.rows.map((row) => [
      row.mmdd,
      `${row.panchangam.solarMonth.nameSanskrit} ${row.panchangam.solarMonth.dayOfMonth}`,
      row.weekdayEn,
      row.panchangam.dayOfWeekSanskrit,
      buildRowDetailsText(row),
    ]);

    // Size typography cleanly for 29-32 day Maasams so each Maasam fits strictly on 1 Portrait Letter page
    const rowCount = bodyRows.length;
    const bodyFontSize = rowCount >= 32 ? 5.0 : 5.15;
    const cellPadY = rowCount >= 32 ? 1.15 : 1.3;

    autoTable(doc, {
      startY: 44,
      margin: { top: 44, right: 16, bottom: 20, left: 16 },
      theme: 'grid',
      pageBreak: 'auto',
      rowPageBreak: 'avoid',
      showHead: 'firstPage',
      head: [
        [
          'Date',
          'Maasam Date',
          'Day',
          'Vasaram',
          'Tithi, Nakshatram, Yogam, Karanam, Rashi, Sun & Muhurtham / Kalam',
        ],
      ],
      body: bodyRows,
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
        fontSize: 6.3,
        cellPadding: { top: 2.2, right: 2.2, bottom: 2.2, left: 2.2 },
      },
      alternateRowStyles: {
        fillColor: [252, 250, 247],
      },
      columnStyles: {
        0: { cellWidth: 28, fontStyle: 'bold', halign: 'center' },
        1: { cellWidth: 66, fontStyle: 'bold' },
        2: { cellWidth: 40 },
        3: { cellWidth: 58 },
        4: { cellWidth: 388 },
      },
      didParseCell: (hookData) => {
        if (hookData.section === 'body') {
          const row = maasam.rows[hookData.row.index];
          if (row && row.dayOfWeek === 0) {
            hookData.cell.styles.fillColor = [254, 245, 245];
            if (hookData.column.index === 2) {
              hookData.cell.styles.textColor = [153, 27, 27];
              hookData.cell.styles.fontStyle = 'bold';
            }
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
