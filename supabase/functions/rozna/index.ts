// الروزنة: محادثة ستيفن (المستخدم) مع ستيفن الوكيل — بدخول برقم سري بدل الإيميل.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "https://stevenkhalfan.github.io",
  "Access-Control-Allow-Headers": "content-type, x-rozna-pin",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

function same(a: string, b: string) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return d === 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const PIN = Deno.env.get("ROZNA_PIN");
    if (!PIN) return json({ error: "no_pin_set" });
    const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { count: fails } = await sb.from("pin_attempts").select("id", { count: "exact", head: true }).eq("ok", false).gte("at", since);
    if ((fails ?? 0) >= 8) return json({ error: "locked" }, 429);
    const pin = req.headers.get("x-rozna-pin") ?? "";
    if (!same(pin, PIN)) { await sb.from("pin_attempts").insert({ ok: false }); return json({ error: "bad_pin" }, 401); }

    const { data: s } = await sb.from("settings").select("value").eq("key", "owner_id").single();
    const owner = s!.value;
    const body = await req.json().catch(() => ({}));

    if (body.action === "send") {
      const text = String(body.text ?? "").trim().slice(0, 4000);
      if (!text) return json({ error: "empty" }, 400);
      await sb.from("messages").insert({ user_id: owner, sender: "me", body: text, kind: "order", handled: false });
    }
    if (body.action === "decision" && body.id) {
      const st = ["active", "done", "cancelled"].includes(body.status) ? body.status : "done";
      await sb.from("decisions").update({ status: st }).eq("id", body.id).eq("user_id", owner);
    }

    if (body.action === "ask" && body.id) {
      const verdict = ["approved", "rejected", "noted", "changes", "deferred", "clarify"].includes(body.verdict) ? body.verdict : "approved";
      const note = String(body.note ?? "").trim().slice(0, 2000);
      if (["noted", "changes", "clarify"].includes(verdict) && !note) return json({ error: "empty" }, 400);
      const { data: a } = await sb.from("asks").update({ status: verdict, answer: note || null, answered_at: new Date().toISOString() })
        .eq("id", body.id).eq("user_id", owner).eq("status", "pending").select("body").single();
      if (a) {
        const TAGS: Record<string, string> = { approved: "✅ موافق على", rejected: "❌ مرفوض", noted: "📝 ملاحظة على", changes: "✏️ طلب تعديل على", deferred: "⏸️ تأجيل", clarify: "❓ طلب توضيح على" };
        const tag = TAGS[verdict];
        await sb.from("messages").insert({ user_id: owner, sender: "me", kind: "order", handled: false,
          body: `${tag}: ${a.body}${note ? `\n${note}` : ""}` });
      }
    }

    const str = (v: unknown, n = 300) => String(v ?? "").trim().slice(0, n);
    const num = (v: unknown) => { const x = Number(v); return Number.isFinite(x) ? Math.round(x * 1000) / 1000 : NaN; };
    const day = (v: unknown) => /^\d{4}-\d{2}-\d{2}$/.test(String(v ?? "")) ? String(v) : null;
    if (body.action === "fin_add") {
      const amount = num(body.amount), kind = body.kind === "income" ? "income" : "expense";
      if (!(amount > 0 && amount < 1e7)) return json({ error: "bad_amount" }, 400);
      await sb.from("finance_entries").insert({ user_id: owner, kind, amount, project: str(body.project, 40) || null, note: str(body.note) || null, on_date: day(body.date) ?? undefined });
    }
    if (body.action === "fin_del" && body.id) await sb.from("finance_entries").delete().eq("id", body.id).eq("user_id", owner);
    if (body.action === "sub_add") {
      const amount = num(body.amount), name = str(body.name, 80);
      if (!name || !(amount >= 0 && amount < 1e7)) return json({ error: "bad_amount" }, 400);
      await sb.from("subscriptions").insert({ user_id: owner, name, amount, cycle: body.cycle === "yearly" ? "yearly" : "monthly", renew_date: day(body.renew), project: str(body.project, 40) || null });
    }
    if (body.action === "sub_cancel" && body.id) await sb.from("subscriptions").update({ status: "cancelled" }).eq("id", body.id).eq("user_id", owner);
    if (body.action === "risk_add") {
      const title = str(body.title); if (!title) return json({ error: "empty" }, 400);
      await sb.from("risks").insert({ user_id: owner, title, project: str(body.project, 40) || null, level: ["عالي", "متوسط", "منخفض"].includes(body.level) ? body.level : "متوسط", owner: str(body.owner, 20) || null, action: str(body.risk_action) || null });
    }
    if (body.action === "risk_close" && body.id) await sb.from("risks").update({ status: "closed", closed_at: new Date().toISOString() }).eq("id", body.id).eq("user_id", owner);
    if (body.action === "plan") {
      const note = str(body.note, 2000);
      const text = body.verdict === "approve" ? `☀️ اعتمدت خطة اليوم${note ? `\n${note}` : ""}` : `✏️ تعديل أولويات اليوم:\n${note}`;
      if (body.verdict !== "approve" && !note) return json({ error: "empty" }, 400);
      await sb.from("messages").insert({ user_id: owner, sender: "me", body: text, kind: "order", handled: false });
    }
    if (body.action === "ms_add") {
      const title = str(body.title, 200), project = str(body.project, 40);
      if (!title || !project) return json({ error: "empty" }, 400);
      await sb.from("milestones").insert({ user_id: owner, project, title, due: day(body.due) });
    }
    if (body.action === "ms_toggle" && body.id) await sb.from("milestones").update({ done: !!body.done }).eq("id", body.id).eq("user_id", owner);
    if (body.action === "ms_del" && body.id) await sb.from("milestones").delete().eq("id", body.id).eq("user_id", owner);
    if (body.action === "proj_status" && body.id && ["green", "yellow", "red", "blue"].includes(body.status))
      await sb.from("projects").update({ status: body.status }).eq("id", body.id).eq("user_id", owner);
    if (body.action === "proj_update" && body.id) {
      const p = str(body.id, 40), note = str(body.note, 1000);
      await sb.from("messages").insert({ user_id: owner, sender: "me", kind: "order", handled: false, body: `📁 طلب تحديث لمشروع «${p}»${note ? `:\n${note}` : ""}` });
    }
    if (body.action === "close") {
      const note = str(body.note, 2000), dt = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Muscat" });
      const T: Record<string, string> = { approve: `🌙 اعتمدت تقرير قهوة المغرب (${dt})`, fix: `✏️ طلب تصحيح على تقرير قهوة المغرب (${dt})`, carry: `↪️ اعتمدت ترحيل المهام المفتوحة لبكرة (${dt})` };
      if (!T[body.verdict]) return json({ error: "empty" }, 400);
      if (body.verdict === "fix" && !note) return json({ error: "empty" }, 400);
      await sb.from("messages").insert({ user_id: owner, sender: "me", kind: "order", handled: false, body: `${T[body.verdict]}${note ? `\n${note}` : ""}` });
      if (body.verdict === "approve") await sb.from("decisions").insert({ user_id: owner, body: `اعتماد تقرير قهوة المغرب — ${dt}`, status: "done" });
    }
    const since90 = new Date(Date.now() - 100 * 864e5).toISOString().slice(0, 10);

    const [msgs, decs, pend, upd, projs, tks, asks, fin, subs, risks, summ, ms] = await Promise.all([
      sb.from("messages").select("id,sender,body,kind,created_at").eq("user_id", owner).in("sender", ["me", "steven"]).order("created_at", { ascending: false }).limit(60),
      sb.from("decisions").select("id,body,status,created_at").eq("user_id", owner).order("created_at", { ascending: false }).limit(40),
      sb.from("messages").select("id", { count: "exact", head: true }).eq("user_id", owner).eq("kind", "order").eq("handled", false),
      sb.from("messages").select("body,created_at").eq("user_id", owner).eq("kind", "update").order("created_at", { ascending: false }).limit(1),
      sb.from("projects").select("id,name,owners,status,link,description").eq("user_id", owner).order("sort"),
      sb.from("tasks").select("member,text,status,project,evidence,blocker,updated_at,due,result").eq("user_id", owner).order("created_at", { ascending: false }).limit(400),
      sb.from("asks").select("id,body,project,member,link,status,answer,created_at,answered_at,priority,reason,recommendation,alternatives,cost,risks,due").eq("user_id", owner).order("created_at", { ascending: false }).limit(60),
      sb.from("finance_entries").select("id,kind,amount,project,note,on_date").eq("user_id", owner).gte("on_date", since90).order("on_date", { ascending: false }).limit(300),
      sb.from("subscriptions").select("id,name,project,amount,cycle,renew_date,status").eq("user_id", owner).eq("status", "active").order("renew_date", { ascending: true }),
      sb.from("risks").select("id,title,project,level,owner,action,status,created_at,closed_at").eq("user_id", owner).order("created_at", { ascending: false }).limit(60),
      sb.from("messages").select("body,created_at").eq("user_id", owner).eq("kind", "summary").order("created_at", { ascending: false }).limit(4),
      sb.from("milestones").select("id,project,title,due,done").eq("user_id", owner).order("due", { ascending: true, nullsFirst: false }),
    ]);
    return json({
      messages: (msgs.data ?? []).reverse(),
      decisions: decs.data ?? [],
      pending: pend.count ?? 0,
      update: upd.data?.[0] ?? null,
      projects: projs.data ?? [],
      tasks: tks.data ?? [],
      asks: asks.data ?? [],
      finance: fin.data ?? [],
      subs: subs.data ?? [],
      risks: risks.data ?? [],
      summaries: summ.data ?? [],
      milestones: ms.data ?? [],
    });
  } catch (e) {
    return json({ error: String((e as Error).message).slice(0, 200) }, 500);
  }
});
