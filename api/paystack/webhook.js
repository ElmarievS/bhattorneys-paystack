import crypto from "crypto";

export const config = { api: { bodyParser: false } };

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

function isValidPaystackSignature(rawBody, signature, secret) {
  const hash = crypto.createHmac("sha512", secret).update(rawBody).digest("hex");
  return hash === signature;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).send("Method not allowed");

  try {
    const rawBody = await readRawBody(req);
    const signature = req.headers["x-paystack-signature"];

    if (!signature || !isValidPaystackSignature(rawBody, signature, process.env.PAYSTACK_SECRET_KEY)) {
      return res.status(401).send("Invalid signature");
    }

    const event = JSON.parse(rawBody.toString("utf8"));

    // Only handle successful charges
    if (event.event !== "charge.success") return res.status(200).send("Ignored");

    // For now we just acknowledge receipt.
    // Next step: update GHL automatically.
    return res.status(200).send("OK");

  } catch (e) {
    console.error(e);
    return res.status(500).send("Server error");
  }
}
