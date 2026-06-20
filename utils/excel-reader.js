import readXlsxFile from 'read-excel-file/node';

export async function readExcel(filePath, worksheetName) {
  const rows = await readXlsxFile(filePath, worksheetName ? { sheet: worksheetName } : undefined);
  if (!rows.length) return [];
  const [headers, ...dataRows] = rows;
  return dataRows.map((row) =>
    Object.fromEntries(headers.map((header, index) => [String(header), row[index] ?? null])),
  );
}
