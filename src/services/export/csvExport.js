function escapeCsv(value) { const text=value==null?"":String(value); return /[",\n\r]/.test(text)?`"${text.replace(/"/g,'""')}"`:text; }
export function downloadCsv(filename,rows,columns) {
  const headers=columns.map(col=>col.label??col.key);
  const lines=[headers.map(escapeCsv).join(","),...rows.map(row=>columns.map(col=>escapeCsv(col.value?col.value(row):row[col.key])).join(","))];
  const blob=new Blob(["\uFEFF",lines.join("\r\n")],{type:"text/csv;charset=utf-8;"});
  const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download=filename.endsWith(".csv")?filename:`${filename}.csv`;link.click();URL.revokeObjectURL(url);
}
