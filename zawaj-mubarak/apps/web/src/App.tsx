import { useState } from 'react';

export default function App() {
  const [view, setView] = useState<'home'|'principles'>('home');
  return <main className="shell">
    <header><div className="brand-mark">ز</div><div><strong>زواج مبارك</strong><small>توفيق جاد.. باحترام وخصوصية</small></div></header>
    <section className="hero">
      <span className="eyebrow">منصة مصرية للزواج الجاد</span>
      <h1>ابدأ طريقك نحو<br/><em>زواج مبارك</em></h1>
      <p>مساحة منظمة للتعارف الجاد، تقوم على الوضوح والاحترام وموافقة الطرفين وحماية الخصوصية.</p>
      <div className="actions"><button onClick={()=>setView('principles')}>اكتشف طريقة العمل</button><a href="#principles">مبادئ المنصة</a></div>
    </section>
    <section className="cards" id="principles">
      <article><b>١</b><h2>استمارات موثقة بالمراجعة</h2><p>تراجع الإدارة الاستمارات قبل ظهورها للبحث.</p></article>
      <article><b>٢</b><h2>خصوصية من البداية</h2><p>لا صور في الإصدار الأول، ولا تظهر أرقام الهواتف في الاستمارات.</p></article>
      <article><b>٣</b><h2>موافقة متبادلة</h2><p>لا يبدأ التواصل إلا بعد موافقة الطرفين وتفعيل التواصل.</p></article>
    </section>
    {view === 'principles' && <section className="notice"><button className="close" onClick={()=>setView('home')}>إغلاق</button><h2>كيف تعمل المنصة؟</h2><p>إنشاء الاستمارة والبحث وإرسال طلب التعارف مجانية. بعد الموافقة المتبادلة يمكن تفعيل التواصل وفق الرسوم المعلنة. موافقة المرأة البالغة على نشر استمارتها والتواصل ومشاركة هاتفها موافقة شخصية مستقلة.</p><p>المنصة لا تضمن إتمام الزواج، ويمكن للمستخدم الإبلاغ عن أي إساءة.</p></section>}
    <footer>© {new Date().getFullYear()} زواج مبارك — نسخة تأسيسية قيد التطوير</footer>
  </main>;
}
