import { useState } from "react";

const BRAND = {
  navy: "#0D1B2A", navyLight: "#1A2E45", gold: "#C9A84C", goldLight: "#E8C96A",
  goldPale: "#F5E9C8", cream: "#FAF7F0", red: "#C0392B", green: "#1E7A4D",
  gray: "#6B7280", grayLight: "#F3F4F6",
};

const sections = [
  { id: "property", icon: "🏠", title: "不動產盤點", subtitle: "你家有哪些房子、土地？", questions: [
    { id: "p1", text: "你（或家人）名下有不動產（房子／土地）嗎？", weight: 5 },
    { id: "p2", text: "你清楚每筆不動產的持有人、持分比例嗎？", weight: 4 },
    { id: "p3", text: "有共同持有的不動產（多人持分）嗎？", weight: 5, reverse: true },
    { id: "p4", text: "你知道這些不動產目前的市場估值嗎？", weight: 3 },
    { id: "p5", text: "有繼承但尚未辦理過戶的不動產嗎？", weight: 5, reverse: true },
  ]},
  { id: "heir", icon: "👨‍👩‍👧‍👦", title: "繼承人狀況", subtitle: "你的繼承人都清楚彼此的情況嗎？", questions: [
    { id: "h1", text: "你有立下有效的遺囑嗎？", weight: 5 },
    { id: "h2", text: "家人都知道你的資產分配意願嗎？", weight: 4 },
    { id: "h3", text: "繼承人中有人旅居海外或失聯嗎？", weight: 4, reverse: true },
    { id: "h4", text: "繼承人之間對於資產如何處理有共識嗎？", weight: 4 },
    { id: "h5", text: "你知道法定特留分的規定嗎？", weight: 3 },
  ]},
  { id: "tax", icon: "📊", title: "稅務與負債", subtitle: "資產背後隱藏的成本你算清楚了嗎？", questions: [
    { id: "t1", text: "你清楚目前名下資產預估的遺產稅金額嗎？", weight: 4 },
    { id: "t2", text: "你的繼承人將來繼承時有足夠現金繳稅嗎？", weight: 5 },
    { id: "t3", text: "不動產上有未還清的貸款或抵押嗎？", weight: 4, reverse: true },
    { id: "t4", text: "你了解房地合一稅對繼承人出售房屋的影響嗎？", weight: 3 },
    { id: "t5", text: "你有做過任何合法節稅規劃嗎？", weight: 3 },
  ]},
  { id: "plan", icon: "📋", title: "傳承規劃執行度", subtitle: "你有沒有把計畫落實成文件或架構？", questions: [
    { id: "pl1", text: "你有設立信託或指定受益人的金融保單嗎？", weight: 4 },
    { id: "pl2", text: "你有做過整體的資產傳承規劃（含保險、信託、遺囑）嗎？", weight: 5 },
    { id: "pl3", text: "你有定期（每2-3年）重新檢視傳承規劃嗎？", weight: 3 },
    { id: "pl4", text: "你的配偶或子女清楚你的金融帳戶、保單所在嗎？", weight: 4 },
    { id: "pl5", text: "你有尋求專業顧問協助規劃資產傳承嗎？", weight: 4 },
  ]},
];

const YES = "yes", NO = "no", SKIP = "skip";

function getRiskLevel(score, max) {
  const pct = score / max;
  if (pct >= 0.8) return { label: "低風險", color: BRAND.green, emoji: "✅", grade: "A" };
  if (pct >= 0.6) return { label: "中度風險", color: "#D97706", emoji: "⚠️", grade: "B" };
  if (pct >= 0.4) return { label: "高風險", color: "#EA580C", emoji: "🔶", grade: "C" };
  return { label: "緊急警示", color: BRAND.red, emoji: "🚨", grade: "D" };
}

function getSectionScore(section, answers) {
  let earned = 0, possible = 0;
  section.questions.forEach((q) => {
    const ans = answers[q.id];
    if (ans === SKIP) return;
    possible += q.weight;
    if (q.reverse ? ans === NO : ans === YES) earned += q.weight;
  });
  return { earned, possible };
}

const recommendations = {
  property: { good: "不動產盤點清晰，有良好基礎可以進一步規劃傳承架構。", bad: "建議立即整理名下所有不動產清冊，特別注意共同持分與未過戶的情形，這是傳承糾紛的高發區。" },
  heir: { good: "繼承人狀況掌握良好，家人溝通基礎紮實。", bad: "建議盡快確認所有繼承人狀況，並將你的資產分配意願以遺囑形式確立，避免日後爭議。" },
  tax: { good: "稅務規劃到位，繼承人不太會因稅務問題陷入困境。", bad: "繼承稅務是最多家庭措手不及的環節。建議現在試算遺產稅，並準備足夠的流動資金或保險來應對。" },
  plan: { good: "傳承架構完整，已將資產保護落實為可執行的安排。", bad: "光有意願不夠，沒有落實成文件與架構的規劃，等同於沒有規劃。建議尋求專業顧問協助建立整體傳承架構。" },
};

export default function App() {
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState("intro");
  const [currentSection, setCurrentSection] = useState(0);
  const allQuestions = sections.flatMap((s) => s.questions);
  const answered = Object.keys(answers).length;
  const totalQ = allQuestions.length;
  function handleAnswer(qid, val) { setAnswers((prev) => ({ ...prev, [qid]: val })); }
  function goNext() {
    if (currentSection < sections.length - 1) { setCurrentSection((s) => s + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }
    else { setStep("result"); window.scrollTo({ top: 0, behavior: "smooth" }); }
  }
  function goPrev() {
    if (currentSection > 0) { setCurrentSection((s) => s - 1); window.scrollTo({ top: 0, behavior: "smooth" }); }
    else { setStep("intro"); }
  }
  function restart() { setAnswers({}); setCurrentSection(0); setStep("intro"); window.scrollTo({ top: 0, behavior: "smooth" }); }
  let totalEarned = 0, totalPossible = 0;
  sections.forEach((s) => { const sc = getSectionScore(s, answers); totalEarned += sc.earned; totalPossible += sc.possible; });
  const overall = getRiskLevel(totalEarned, totalPossible || 1);
  const sec = sections[currentSection];
  const secAnswered = sec.questions.every((q) => answers[q.id]);
  return (
    <div style={{ minHeight: "100vh", background: BRAND.cream, fontFamily: "'Noto Sans TC', 'PingFang TC', sans-serif" }}>
      <div style={{ background: BRAND.navy, padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
        <div>
          <div style={{ color: BRAND.gold, fontSize: 11, letterSpacing: 3, fontWeight: 700 }}>資產健檢室</div>
          <div style={{ color: "white", fontSize: 14, fontWeight: 600, marginTop: 2 }}>資產傳承健檢表</div>
        </div>
        {step === "quiz" && (
          <div style={{ textAlign: "right" }}>
            <div style={{ color: BRAND.goldLight, fontSize: 11 }}>已完成</div>
            <div style={{ color: "white", fontSize: 18, fontWeight: 700 }}>{answered}<span style={{ color: BRAND.gray, fontSize: 12 }}>/{totalQ}</span></div>
          </div>
        )}
      </div>
      {step === "intro" && (
        <div style={{ maxWidth: 560, margin: "0 auto", padding: "32px 20px" }}>
          <div style={{ background: BRAND.navy, borderRadius: 16, padding: "32px 28px", marginBottom: 24, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -20, right: -20, fontSize: 120, opacity: 0.06 }}>🏠</div>
            <div style={{ color: BRAND.gold, fontSize: 11, letterSpacing: 3, fontWeight: 700, marginBottom: 12 }}>FREE TOOL · 2026版</div>
            <h1 style={{ color: "white", fontSize: 26, fontWeight: 800, lineHeight: 1.3, margin: "0 0 16px" }}>你的房子，<br />未來是資產<br />還是<span style={{ color: BRAND.gold }}>家族未爆彈</span>？</h1>
            <p style={{ color: "#94A3B8", fontSize: 14, lineHeight: 1.7, margin: "0 0 24px" }}>日本900萬間空屋，6成與繼承問題有關。<br />台灣正走在同一條路上。<br />3分鐘，看看你的資產傳承風險在哪裡。</p>
            <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
              {[["20題", "快速健檢"], ["4大面向", "全面盤點"], ["即時報告", "風險評分"]].map(([num, label]) => (
                <div key={num}><div style={{ color: BRAND.gold, fontSize: 20, fontWeight: 800 }}>{num}</div><div style={{ color: "#94A3B8", fontSize: 11 }}>{label}</div></div>
              ))}
            </div>
          </div>
          <div style={{ background: "white", borderRadius: 12, padding: "20px", marginBottom: 20, border: `1px solid ${BRAND.goldPale}` }}>
            <div style={{ fontSize: 12, color: BRAND.gray, fontWeight: 600, marginBottom: 12, letterSpacing: 1 }}>健檢涵蓋4大面向</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {sections.map((s) => (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", background: BRAND.cream, borderRadius: 8 }}>
                  <span style={{ fontSize: 20 }}>{s.icon}</span>
                  <div><div style={{ fontSize: 13, fontWeight: 700, color: BRAND.navy }}>{s.title}</div><div style={{ fontSize: 10, color: BRAND.gray }}>{s.questions.length} 題</div></div>
                </div>
              ))}
            </div>
          </div>
          <button onClick={() => setStep("quiz")} style={{ width: "100%", background: BRAND.gold, color: BRAND.navy, border: "none", borderRadius: 12, padding: "18px 0", fontSize: 17, fontWeight: 800, cursor: "pointer", letterSpacing: 1 }}>開始健檢 →</button>
          <div style={{ textAlign: "center", marginTop: 12, color: BRAND.gray, fontSize: 12 }}>約3分鐘 · 完全免費 · 即時出報告</div>
        </div>
      )}
      {step === "quiz" && (
        <div style={{ maxWidth: 560, margin: "0 auto", padding: "24px 20px" }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              {sections.map((s, i) => (
                <div key={s.id} style={{ flex: 1, marginRight: i < sections.length - 1 ? 6 : 0 }}>
                  <div style={{ height: 4, borderRadius: 2, background: i < currentSection ? BRAND.gold : i === currentSection ? BRAND.goldLight : "#D1D5DB" }} />
                  <div style={{ textAlign: "center", fontSize: 10, marginTop: 4, color: i === currentSection ? BRAND.navy : BRAND.gray, fontWeight: i === currentSection ? 700 : 400 }}>{s.icon}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ background: BRAND.navy, borderRadius: 12, padding: "20px", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 32 }}>{sec.icon}</div>
              <div>
                <div style={{ color: BRAND.gold, fontSize: 10, letterSpacing: 2, fontWeight: 700 }}>第 {currentSection + 1} 部分 / 共 {sections.length}</div>
                <div style={{ color: "white", fontSize: 18, fontWeight: 800, marginTop: 2 }}>{sec.title}</div>
                <div style={{ color: "#94A3B8", fontSize: 12, marginTop: 2 }}>{sec.subtitle}</div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
            {sec.questions.map((q, qi) => {
              const ans = answers[q.id];
              return (
                <div key={q.id} style={{ background: "white", borderRadius: 12, padding: "16px", border: `2px solid ${ans ? BRAND.gold : "#E5E7EB"}`, transition: "border-color 0.2s" }}>
                  <div style={{ fontSize: 13, color: BRAND.navy, fontWeight: 600, lineHeight: 1.6, marginBottom: 12 }}>
                    <span style={{ color: BRAND.gold, fontWeight: 800, marginRight: 6 }}>Q{qi + 1}</span>{q.text}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    {[{ val: YES, label: "✓ 是" }, { val: NO, label: "✗ 否" }, { val: SKIP, label: "— 不確定" }].map(({ val, label }) => (
                      <button key={val} onClick={() => handleAnswer(q.id, val)} style={{ flex: val === SKIP ? 1.2 : 1, padding: "10px 8px", border: "none", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer", background: ans === val ? (val === YES ? BRAND.green : val === NO ? BRAND.red : BRAND.gray) : BRAND.grayLight, color: ans === val ? "white" : BRAND.gray, transition: "all 0.15s" }}>{label}</button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={goPrev} style={{ flex: 1, padding: "14px 0", border: `2px solid ${BRAND.navy}`, borderRadius: 10, background: "transparent", color: BRAND.navy, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>← 上一步</button>
            <button onClick={goNext} disabled={!secAnswered} style={{ flex: 2, padding: "14px 0", border: "none", borderRadius: 10, background: secAnswered ? BRAND.gold : "#D1D5DB", color: secAnswered ? BRAND.navy : BRAND.gray, fontSize: 14, fontWeight: 800, cursor: secAnswered ? "pointer" : "not-allowed" }}>{currentSection < sections.length - 1 ? "下一部分 →" : "查看健檢報告 →"}</button>
          </div>
          {!secAnswered && <div style={{ textAlign: "center", marginTop: 10, color: BRAND.gray, fontSize: 12 }}>請回答本區所有題目後繼續</div>}
        </div>
      )}
      {step === "result" && (
        <div style={{ maxWidth: 560, margin: "0 auto", padding: "24px 20px" }}>
          <div style={{ background: BRAND.navy, borderRadius: 16, padding: "28px 24px", marginBottom: 20, textAlign: "center", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -30, right: -30, fontSize: 140, opacity: 0.05 }}>{overall.emoji}</div>
            <div style={{ color: BRAND.gold, fontSize: 11, letterSpacing: 3, fontWeight: 700, marginBottom: 16 }}>你的資產傳承健檢結果</div>
            <div style={{ fontSize: 80, marginBottom: 8 }}>{overall.emoji}</div>
            <div style={{ color: "white", fontSize: 40, fontWeight: 900, letterSpacing: -1 }}>{overall.grade}</div>
            <div style={{ color: overall.color, fontSize: 20, fontWeight: 800, marginTop: 4 }}>{overall.label}</div>
            <div style={{ color: "#94A3B8", fontSize: 13, marginTop: 8 }}>健檢得分：{totalEarned} / {totalPossible} 分</div>
          </div>
          <div style={{ background: "white", borderRadius: 12, padding: "20px", marginBottom: 20, border: "1px solid #E5E7EB" }}>
            <div style={{ fontSize: 12, color: BRAND.gray, fontWeight: 700, letterSpacing: 1, marginBottom: 16 }}>各面向風險分析</div>
            {sections.map((s) => {
              const sc = getSectionScore(s, answers);
              const risk = getRiskLevel(sc.earned, sc.possible || 1);
              const pct = sc.possible > 0 ? Math.round((sc.earned / sc.possible) * 100) : 0;
              const reco = recommendations[s.id];
              const isGood = pct >= 60;
              return (
                <div key={s.id} style={{ marginBottom: 20, paddingBottom: 20, borderBottom: "1px solid #F3F4F6" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: 18 }}>{s.icon}</span><span style={{ fontSize: 14, fontWeight: 700, color: BRAND.navy }}>{s.title}</span></div>
                    <span style={{ fontSize: 12, fontWeight: 800, color: risk.color }}>{risk.label}</span>
                  </div>
                  <div style={{ background: "#F3F4F6", borderRadius: 4, height: 8, marginBottom: 10, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: risk.color, borderRadius: 4 }} />
                  </div>
                  <div style={{ background: isGood ? "#F0FDF4" : "#FFF7ED", borderLeft: `3px solid ${isGood ? BRAND.green : "#EA580C"}`, borderRadius: "0 8px 8px 0", padding: "10px 12px", fontSize: 12, color: isGood ? "#166534" : "#9A3412", lineHeight: 1.6 }}>{isGood ? reco.good : reco.bad}</div>
                </div>
              );
            })}
          </div>
          <div style={{ background: "#FFF7ED", border: "1px solid #FED7AA", borderRadius: 12, padding: "18px", marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#92400E", marginBottom: 10 }}>⚠️ 需要注意的答案</div>
            {sections.flatMap((s) => s.questions.filter((q) => { const ans = answers[q.id]; return (q.reverse && ans === YES) || (!q.reverse && ans === NO) || ans === SKIP; }).map((q) => (
              <div key={q.id} style={{ display: "flex", gap: 8, marginBottom: 6, fontSize: 12, color: "#92400E" }}><span>•</span><span>{q.text}</span></div>
            ))).slice(0, 8)}
          </div>
          <div style={{ background: BRAND.navy, borderRadius: 16, padding: "28px 24px", marginBottom: 16, textAlign: "center" }}>
            <div style={{ fontSize: 24, marginBottom: 12 }}>📱</div>
            <div style={{ color: "white", fontSize: 17, fontWeight: 800, lineHeight: 1.4, marginBottom: 8 }}>想知道怎麼改善這些風險？</div>
            <div style={{ color: "#94A3B8", fontSize: 13, lineHeight: 1.6, marginBottom: 20 }}>在 Instagram 或 LINE 留言「<span style={{ color: BRAND.gold, fontWeight: 700 }}>健檢</span>」，<br />Jacko 會提供一對一諮詢，幫你找出你的資產傳承漏洞。</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <a href="https://www.instagram.com/jacko9319" target="_blank" rel="noopener noreferrer" style={{ background: BRAND.gold, color: BRAND.navy, borderRadius: 10, padding: "14px 0", fontSize: 14, fontWeight: 800, textDecoration: "none", display: "block" }}>IG 留言「健檢」→ @jacko9319</a>
              <a href="https://line.me/R/ti/p/@assetcheck.tw" target="_blank" rel="noopener noreferrer" style={{ background: "#06C755", color: "white", borderRadius: 10, padding: "14px 0", fontSize: 14, fontWeight: 800, textDecoration: "none", display: "block" }}>LINE 加入 @assetcheck.tw</a>
            </div>
          </div>
          <button onClick={restart} style={{ width: "100%", padding: "14px 0", border: `2px solid ${BRAND.navy}`, borderRadius: 10, background: "transparent", color: BRAND.navy, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>重新健檢</button>
          <div style={{ textAlign: "center", marginTop: 20, color: BRAND.gray, fontSize: 11, lineHeight: 1.6 }}>本健檢表由資產健檢室 Jacko 設計，僅供初步風險評估，<br />不構成法律或稅務建議。實際規劃請洽專業顧問。</div>
        </div>
      )}
    </div>
  );
}
