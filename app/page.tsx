export default function HomePage() {
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: 24 }}>
      <h1>POS-SMA API</h1>
      <p>Backend aktif. Semua endpoint berada di bawah <code>/api</code>.</p>
      <ul>
        <li><code>POST /api/auth/login</code></li>
        <li><code>GET /api/products</code></li>
        <li><code>POST /api/transactions</code></li>
        <li><code>GET /api/reports/daily</code></li>
        <li><code>GET /api/cron/heartbeat</code></li>
      </ul>
    </main>
  );
}
