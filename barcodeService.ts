import bwipjs from 'bwip-js';
import { AamvaData } from './types';

const formatDate = (dateStr: string): string => {
  // Converts YYYY-MM-DD to MMDDYYYY (AAMVA format)
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  return `${month}${day}${year}`;
};

const buildAamvaString = (data: AamvaData): string => {
  const LF = '\n';    // data element separator
  const RS = '\x1e';  // record separator
  const CR = '\r';    // segment terminator

  const iin = (data.issuerIdNumber || '000000').substring(0, 6).padStart(6, '0');
  const aamvaVer = (data.aamvaVersion || '08').substring(0, 2).padStart(2, '0');
  const jurVer = (data.jurisdictionVersion || '00').substring(0, 2).padStart(2, '0');

  const fields: string[] = [];

  const add = (id: string, value: string | undefined | null) => {
    if (value !== undefined && value !== null && value !== '') {
      fields.push(`${id}${value}`);
    }
  };

  add('DAQ', data.DAQ);
  add('DCS', data.DCS);
  add('DAC', data.DAC);
  add('DAD', data.DAD);
  add('DBB', data.DBB ? formatDate(data.DBB) : undefined);
  add('DBC', data.DBC);
  add('DAY', data.DAY);
  add('DAG', data.DAG);
  add('DAH', data.DAH);
  add('DAI', data.DAI);
  add('DAJ', data.DAJ);
  if (data.DAK) {
    const zip = data.DAK.replace(/[^0-9]/g, '');
    add('DAK', zip.length <= 5 ? zip.padEnd(9, ' ') : zip.substring(0, 9));
  }
  add('DCG', data.DCG || 'USA');
  add('DBD', data.DBD ? formatDate(data.DBD) : undefined);
  add('DBA', data.DBA ? formatDate(data.DBA) : undefined);
  add('DCA', data.DCA);
  add('DCB', data.DCB);
  add('DCD', data.DCD);
  add('DCF', data.DCF);
  if (data.DAU) {
    add('DAU', String(data.DAU).padStart(3, '0'));
  }
  if (data.DAW) {
    add('DAW', String(data.DAW).padStart(3, '0'));
  }
  add('DDE', data.DDE);
  add('DDF', data.DDF);
  add('DDG', data.DDG);
  add('DDA', data.DDA);
  add('DDB', data.DDB ? formatDate(data.DDB) : undefined);
  add('DCK', data.DCK);
  add('DDK', data.DDK);

  // Subfile data: "DL" marker + LF-separated fields + CR terminator
  const subfileData = `DL${fields.join(LF)}${CR}`;
  const subfileLength = String(subfileData.length).padStart(4, '0');

  // Entry header: subfile type (2) + offset (4) + length (4) = 10 chars
  // Offset 0010 = data starts right after the 10-char entry header
  const entryHeader = `DL0010${subfileLength}`;

  // File header: compliance indicator + separators + "ANSI " + IIN + versions + entry count
  const fileHeader = `@${LF}${RS}${CR}ANSI ${iin}${aamvaVer}${jurVer}01${entryHeader}`;

  return fileHeader + subfileData;
};

export const generateBarcodeImage = (data: AamvaData): string => {
  const barcodeText = buildAamvaString(data);

  const canvas = document.createElement('canvas');
  bwipjs.toCanvas(canvas, {
    bcid: 'pdf417',
    text: barcodeText,
    scale: 3,
    height: 12,
    includetext: false,
    eclevel: 5,
  });

  return canvas.toDataURL('image/png');
};
