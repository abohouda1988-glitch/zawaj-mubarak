import { FormEvent, useEffect, useState } from 'react';

type Profile = { _id?: string; id?: string; subjectType: 'groom'|'bride'; displayName: string; age: number; governorate: string; maritalStatus: string; education: string; about: string };
const API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function App() {
 const [tab,setTab] = useState<'home'|'create'|'search'>('home');
 const [profiles,setProfiles] = useState<Profile[]>([]);
 const [status,setStatus] = useState('');
 const [loading,setLoading] = useState(false);
 const [form,setForm] = useState({subjectType:'groom',displayName:'',age:'',governorate:'',maritalStatus:'',education:'',about:'',subjectConsent:false,isPrivate:false});
 const [filter,setFilter] = useState('');
 async function search() {
  setLoading(true); setStatus('');
  try { const q = filter ? '?governorate='+encodeURIComponent(filter) : ''; const r=await fetch(API+'/profiles'+q); if(!r.ok) throw new Error('تعذر تحميل الاستمارات'); setProfiles(await r.json()); }
  catch(e) { setStatus(e instanceof Error ? e.message : 'تعذر الاتصال بالخادم'); }
  finally { setLoading(false); }
 }
 useEffect(()=>{ if(tab==='search') void search(); },[tab]);
 async function submit(e:FormEvent) {
  e.preventDefault(); setLoading(true); setStatus('');
  try {
   const r=await fetch(API+'/profiles',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,age:Number(form.age)})});
   const data=await r.json(); if(!r.ok) throw new Error(data.message || 'تعذر إرسال الاستمارة');
   setStatus(data.message || 'تم استلام الاستمارة'); setForm({subjectType:'groom',displayName:'',age:'',governorate:'',maritalStatus:'',education:'',about:'',subjectConsent:false,isPrivate:false});
  } catch(e) { setStatus(e instanceof Error ? e.message : 'حدث خطأ'); }
  finally { setLoading(false); }
 }
 return <main className="app" dir="rtl">
  <header className="topbar"><a className="brand" href="#" onClick={()=>setTab('home')}><span className="brand-icon">ز</span><span><b>زواج مبارك</b><small>توفيق جاد.. باحترام وخصوصية</small></span></a><nav><button className={tab==='home'?'active':''} onClick={()=>setTab('home')}>الرئيسية</button><button className={tab==='search'?'active':''} onClick={()=>setTab('search')}>استكشف الاستمارات</button><button className="nav-cta" onClick={()=>setTab('create')}>أنشئ استمارتك</button></nav></header>
  {tab==='home' && <><section className="hero"><div className="hero-copy"><span className="eyebrow">منصة مصرية للزواج الجاد</span><h1>خطوة هادئة نحو<br/><em>زواج مبارك</em></h1><p>مساحة منظمة للتعارف الجاد، أساسها الوضوح والاحترام والاختيار الحر وموافقة الطرفين.</p><div className="hero-actions"><button onClick={()=>setTab('create')}>ابدأ استمارتك <span>←</span></button><button className="text-button" onClick={()=>setTab('search')}>تصفح الاستمارات</button></div><div className="trust-row"><span>✓ مراجعة قبل النشر</span><span>✓ خصوصية البيانات</span><span>✓ البالغون 18+</span></div></div><div className="hero-art"><div className="arch"><div className="sun"></div><div className="arch-line"></div><div className="plant plant-one">❋</div><div className="plant plant-two">❋</div><div className="art-note"><b>الاختيار باحترام</b><small>كل خطوة بموافقة واضحة</small></div></div></div></section>
  <section className="principles"><div className="section-head"><span className="eyebrow">على أي أساس؟</span><h2>الجدية تبدأ من الأمان</h2><p>قواعد واضحة تحفظ كرامة وخصوصية كل شخص.</p></div><div className="principle-grid"><article><i>01</i><h3>مراجعة قبل الظهور</h3><p>كل استمارة تظل قيد المراجعة ولا تظهر في البحث إلا بعد اعتماد الإدارة.</p></article><article><i>02</i><h3>خصوصية محفوظة</h3><p>لا صور في الإصدار الأول، ولا تُعرض أرقام الهواتف في نتائج البحث.</p></article><article><i>03</i><h3>موافقة شخصية</h3><p>موافقة المرأة البالغة على نشر استمارتها موافقة شخصية وصريحة.</p></article></div></section></>}
  {tab==='create' && <section className="panel"><div className="section-head"><span className="eyebrow">بداية موفقة</span><h2>إنشاء استمارة</h2><p>املأ البيانات الأساسية. لن تظهر الاستمارة قبل مراجعة الإدارة واعتمادها.</p></div><form className="profile-form" onSubmit={submit}><label>الاستمارة تخص<select value={form.subjectType} onChange={e=>setForm({...form,subjectType:e.target.value as 'groom'|'bride'})}><option value="groom">عريس</option><option value="bride">عروسة</option></select></label><label>الاسم المعروض<input required maxLength={60} value={form.displayName} onChange={e=>setForm({...form,displayName:e.target.value})} placeholder="الاسم الأول أو اسم عرض مناسب"/></label><label>السن<input required type="number" min="18" max="100" value={form.age} onChange={e=>setForm({...form,age:e.target.value})}/></label><label>المحافظة<input required maxLength={40} value={form.governorate} onChange={e=>setForm({...form,governorate:e.target.value})} placeholder="مثال: القاهرة"/></label><label>الحالة الاجتماعية<input required maxLength={40} value={form.maritalStatus} onChange={e=>setForm({...form,maritalStatus:e.target.value})}/></label><label>المؤهل الدراسي<input required maxLength={80} value={form.education} onChange={e=>setForm({...form,education:e.target.value})}/></label><label className="wide">نبذة مختصرة<textarea required maxLength={1000} rows={4} value={form.about} onChange={e=>setForm({...form,about:e.target.value})} placeholder="اكتب نبذة محترمة وواضحة عن نفسك وما تبحث عنه"/></label>{form.subjectType==='bride' && <label className="consent wide"><input type="checkbox" checked={form.subjectConsent} onChange={e=>setForm({...form,subjectConsent:e.target.checked})}/> أقرّ بأنني صاحبة الاستمارة البالغة، وأوافق بنفسي وبشكل صريح على تقديمها للمراجعة والنشر بعد الاعتماد.</label>}<label className="consent wide"><input type="checkbox" checked={form.isPrivate} onChange={e=>setForm({...form,isPrivate:e.target.checked})}/> أفضّل أن تكون الاستمارة خاصة ولا تظهر في البحث العام.</label><div className="wide"><button className="primary" disabled={loading}>{loading?'جارٍ الإرسال…':'إرسال للمراجعة'}</button>{status && <p className="feedback">{status}</p>}</div></form></section>}
  {tab==='search' && <section className="panel"><div className="section-head"><span className="eyebrow">مساحة التعارف الجاد</span><h2>الاستمارات المعتمدة</h2><p>تظهر هنا الاستمارات العامة التي اعتمدتها الإدارة فقط.</p></div><div className="searchbar"><input placeholder="ابحث بالمحافظة" value={filter} onChange={e=>setFilter(e.target.value)}/><button className="primary" onClick={()=>void search()}>بحث</button></div>{status && <p className="feedback">{status}</p>}{loading?<p>جارٍ التحميل…</p>:<div className="profile-grid">{profiles.map(p=><article className="profile-card" key={p._id||p.id}><span className="profile-type">{p.subjectType==='groom'?'استمارة عريس':'استمارة عروسة'}</span><h3>{p.displayName}</h3><p>{p.age} سنة · {p.governorate}</p><p>{p.maritalStatus} · {p.education}</p><p>{p.about}</p><small>التواصل لا يُفتح إلا بعد الموافقات المطلوبة وتفعيل الخدمة.</small></article>)}</div>}{!loading && profiles.length===0 && <p className="empty">لا توجد استمارات معتمدة مطابقة حالياً.</p>}</section>}
  <footer><b>زواج مبارك</b><span>© {new Date().getFullYear()} — منصة قيد التطوير</span><p>لا تضمن المنصة إتمام الزواج. لا تشارك بيانات شخصية حساسة في النبذة.</p></footer>
 </main>;
}
