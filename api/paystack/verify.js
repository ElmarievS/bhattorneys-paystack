export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { reference } = req.body || {};
    if (!reference) return res.status(400).json({ error: "Missing reference" });

    const r = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` }
    });

    const j = await r.json();

    if (!j.status || !j.data || j.data.status !== "success") {
      return res.status(400).json({ ok: false, message: "Payment not successful", paystack: j?.data?.status || "unknown" });
    }

    return res.status(200).json({
      ok: true,
      reference,
      amount: j.data.amount,
      currency: j.data.currency,
      paidAt: j.data.paid_at,
      metadata: j.data.metadata || null
    });

  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
}
