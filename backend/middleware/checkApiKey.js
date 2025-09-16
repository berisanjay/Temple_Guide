// middleware/checkApiKey.js
export default function checkApiKey(req, res, next) {
  const apiKey = req.headers["x-api-key"];
  // ensure env var name matches .env: ADMIN_API_KEY
  if (!apiKey || apiKey !== process.env.ADMIN_API_KEY) {
    return res.status(403).json({ error: "Forbidden: API key missing or invalid" });
  }
  next();
}
