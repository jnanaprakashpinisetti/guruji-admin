import { formatDate } from "../../utils/dateFormat";
import * as XLSX from "xlsx";
import { devoteeName, getVisitCount, getVisits } from "./devoteeService";
export function exportDevoteesExcel(rows) {
 const data=rows.map(r=>({"ID No":r.devoteeId,"Name":devoteeName(r),"Gender":r.gender||"","Mobile":r.cell||"","WhatsApp":r.whatsapp||"","State":r.state||"","District":r.district||"","Mandal":r.mandal||"","City":r.city||"","Visits":getVisitCount(r),"Persons Visited":getVisits(r),"Created By":r.createdBy?.name||"","Created Date":r.createdAtMs?formatDate(r.createdAtMs):""}));
 const sheet=XLSX.utils.json_to_sheet(data);const book=XLSX.utils.book_new();XLSX.utils.book_append_sheet(book,sheet,"Devotees");XLSX.writeFile(book,`Guruji-Devotees-${new Date().toISOString().slice(0,10)}.xlsx`);
}
