import React, { useMemo, useState } from "react";
import { Button, FormField, SuccessModal } from "../../../components/componentRegistry";
import { addDevoteeWish, devoteeName } from "../../../services/devotees/devoteeService";
import { useAuth } from "../../../hooks/useAuth";
import { usePermissions } from "../../../hooks/usePermissions";
import { formatDate } from "../../../utils/dateFormat";

export default function Wishes({ devotee, onChanged }) {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const wishes = useMemo(() => Object.values(devotee.wishes || {}).sort((a,b)=>(b.createdAtMs||0)-(a.createdAtMs||0)), [devotee.wishes]);
  const latest = wishes[0]?.message || "May the blessings of Guruji bring peace, good health and happiness to you and your family.";
  const fileName = `${devotee.devoteeId}-Blessing-to-${(devoteeName(devotee)||"Devotee").replace(/[^a-z0-9]+/gi,"-")}`;
  const escapeHtml = (value) => String(value || "").replace(/[&<>"']/g, (character) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[character]));
  const share = async () => {
    const safeName = escapeHtml(devoteeName(devotee));
    const safeCity = escapeHtml(devotee.city);
    const safeDob = escapeHtml(formatDate(devotee.dob));
    const safeMessage = escapeHtml(latest);
    const devoteePhoto = escapeHtml(devotee.photoUrl || "");
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${fileName}</title><style>body{font-family:Arial,sans-serif;background:#fff;color:#263445;padding:40px;text-align:center}.card{max-width:700px;margin:auto;border:2px solid #d9ad35;border-radius:20px;padding:36px}.guruji{width:150px;height:150px;border-radius:50%;background:linear-gradient(135deg,#e6edf4,#c5d2df);display:grid;place-items:center;margin:20px auto;font-size:64px;color:#536579}.devotee-photo{width:96px;height:96px;object-fit:cover;border-radius:50%;border:3px solid #d9ad35}.person{font-size:24px;font-weight:bold}.message{font-size:20px;line-height:1.6;margin-top:24px}</style></head><body><div class="card"><h1>Guruji's Blessings</h1><div class="guruji">🙏</div>${devoteePhoto?`<img class="devotee-photo" src="${devoteePhoto}" alt="Devotee photo">`:""}<div class="person">${safeName}</div><p>${safeCity}</p><p>${safeDob}</p><div class="message">${safeMessage}</div></div></body></html>`;
    const file = new File([html], `${fileName}.html`, { type: "text/html" });
    try {
      if (navigator.share && navigator.canShare?.({ files: [file] })) await navigator.share({ title: "Guruji's Blessings", files: [file] });
      else {
        const url = URL.createObjectURL(file);
        const a = document.createElement("a"); a.href=url; a.download=`${fileName}.html`; a.click(); URL.revokeObjectURL(url);
      }
    } catch (e) { if (e.name !== "AbortError") setError("Unable to share the blessing file."); }
  };
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setError("");
    try { await addDevoteeWish(devotee, message, user); setMessage(""); setSuccess(true); onChanged?.(); }
    catch (e) { setError(e.message || "Unable to save wish."); }
    finally { setBusy(false); }
  };
  return <div className="devotee-tab-content">
    <article className="devotee-wish-template">
      <div className="devotee-wish-template__actions">
        <Button size="sm" onClick={share}><i className="bi bi-share me-1"/>Share HTML</Button>
        <Button size="sm" variant="secondary" onClick={()=>{const previousTitle=document.title;document.title=fileName;window.print();document.title=previousTitle;}}><i className="bi bi-file-earmark-pdf me-1"/>Save PDF</Button>
      </div>
      <div className="devotee-wish-template__guruji" aria-label="Guruji placeholder"><i className="bi bi-flower1"/></div>
      <p className="devotee-wish-template__eyebrow">With divine blessings</p>
      <h2>Guruji's Blessings</h2>
      {devotee.photoUrl && <img className="devotee-wish-template__devotee-photo" src={devotee.photoUrl} alt={`${devoteeName(devotee)} profile`} />}
      <h3>{devoteeName(devotee)}</h3>
      <p>{[devotee.city, formatDate(devotee.dob, "")].filter(Boolean).join(" · ")}</p>
      <blockquote>{latest}</blockquote>
      <small>{devotee.devoteeId}</small>
    </article>
    <SuccessModal open={success} title="Wish Saved" message="The greeting message was saved successfully." onClose={()=>setSuccess(false)}/>
    {can("devotees-list.create") && <form className="devotee-inline-form mt-3" onSubmit={save}>
      <FormField label="Add greeting / blessing message"><textarea className="admin-textarea" value={message} onChange={e=>setMessage(e.target.value)} placeholder="Enter a personal blessing message..."/></FormField>
      {error && <p className="text-danger">{error}</p>}
      <div className="d-flex justify-content-end mt-2"><Button type="submit" disabled={!message.trim()} loading={busy}>Save Wish</Button></div>
    </form>}
    {wishes.length>1 && <div className="mt-3"><h4 className="h6">Previous wishes</h4>{wishes.slice(1).map(item=><div className="devotee-list-row" key={item.id}>{item.message}</div>)}</div>}
  </div>;
}
