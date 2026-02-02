import React, { useState, useEffect, useMemo } from 'react';

// Realtime Analytics Secure Dashboard - Single-file React component
// - TailwindCSS classes used (no imports needed in canvas preview)
// - Uses simple in-file mock data and simulated realtime updates
// - Sections: Overview KPIs, Live Metric Chart, GraphQL Schema viewer, RBAC Matrix, Security Rules, Server Snippets
// - Buttons to copy snippets to clipboard

export default function RealtimeSecureDashboard() {
  // Mock user role
  const [role, setRole] = useState('ANALYST');

  // Simulated live metric stream (orders_revenue)
  const [points, setPoints] = useState(() => {
    const now = Date.now();
    return Array.from({ length: 12 }).map((_, i) => ({
      timestamp: new Date(now - (11 - i) * 1000).toISOString(),
      value: Math.round(5000 + Math.random() * 2000)
    }));
  });

  useEffect(() => {
    const t = setInterval(() => {
      setPoints(prev => {
        const next = prev.slice(1);
        next.push({ timestamp: new Date().toISOString(), value: Math.round(5000 + Math.random() * 2000) });
        return next;
      });
    }, 2000);
    return () => clearInterval(t);
  }, []);

  // Derived KPI values
  const latest = points[points.length - 1];
  const avg = useMemo(() => Math.round(points.reduce((s, p) => s + p.value, 0) / points.length), [points]);
  const change = useMemo(() => {
    const prev = points[points.length - 2]?.value || latest.value;
    return Math.round(((latest.value - prev) / prev) * 100);
  }, [points, latest]);

  // Content blocks (GraphQL schema + server snippet + RBAC matrix + Security rules)
  const graphqlSDL = `scalar DateTime
scalar JSON

enum Role { ADMIN MANAGER ANALYST READONLY }

type User { id: ID! email: String! name: String role: Role! }

type MetricPoint { timestamp: DateTime! value: Float! metadata: JSON }

type Metric { name: String! latest: MetricPoint timeseries(from: DateTime!, to: DateTime!): [MetricPoint!]! }

type Dashboard { id: ID! name: String! widgets: [Widget!]! }

enum WidgetType { KPI LINE_CHART TABLE }

input WidgetQueryInput { metricName: String! filters: JSON aggregation: String }

type Query { me: User listDashboards: [Dashboard!]! metric(name: String!): Metric queryMetricTimeseries(input: WidgetQueryInput!): [MetricPoint!]! }

type Mutation { login(email: String!, password: String!): AuthPayload! ingestMetric(name: String!, timestamp: DateTime!, value: Float!, metadata: JSON): Boolean }

type Subscription { metricUpdated(metricName: String!): MetricPoint! }`;

  const serverSnippet = `// Express + Apollo (simplified)
const server = new ApolloServer({
  typeDefs, resolvers,
  context: ({ req, connection }) => {
    const token = req?.headers?.authorization?.replace('Bearer ', '');
    const user = getUserFromToken(token);
    return { user, pubsub };
  },
  validationRules: [ depthLimit(6), createComplexityRule({ maximumComplexity: 2000 }) ]
});`;

  const rbacMatrix = [
    { role: 'ADMIN', view: true, edit: true, ingest: true, viewSensitive: true, export: true, manageUsers: true },
    { role: 'MANAGER', view: true, edit: true, ingest: true, viewSensitive: true, export: true, manageUsers: false },
    { role: 'ANALYST', view: true, edit: true, ingest: true, viewSensitive: false, export: true, manageUsers: false },
    { role: 'READONLY', view: true, edit: false, ingest: false, viewSensitive: false, export: false, manageUsers: false }
  ];

  const securityRules = [
    { id: 1, title: 'Require TLS / WSS', desc: 'All connections must use HTTPS/TLS and secure WebSockets (wss://).' },
    { id: 2, title: 'GraphQL Depth Limit', desc: 'Apply graphql-depth-limit (maxDepth = 6).' },
    { id: 3, title: 'Query Complexity', desc: 'Reject queries above a cost threshold (e.g., 2000).' },
    { id: 4, title: 'Persisted Queries', desc: 'Use persisted queries for production UI clients.' },
    { id: 5, title: 'Field-level Authorization', desc: 'Resolvers must enforce allowed fields per-role.' },
    { id: 6, title: 'Encrypt sensitive fields at-rest', desc: 'Use DB-level encryption or application-level field encryption.' }
  ];

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
      alert('Copied to clipboard');
    }).catch(() => alert('Unable to copy'));
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Realtime Analytics — Secure Dashboard (Prototype)</h1>
          <p className="text-sm text-slate-600">Interactive prototype showing architecture, schema, RBAC and security rules. Simulated live metrics below.</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-sm text-slate-700">Role:</label>
          <select value={role} onChange={e => setRole(e.target.value)} className="px-3 py-2 border rounded">
            <option>ADMIN</option>
            <option>MANAGER</option>
            <option>ANALYST</option>
            <option>READONLY</option>
          </select>
        </div>
      </header>

      <main className="grid grid-cols-12 gap-6">
        {/* Left column: KPIs + chart */}
        <section className="col-span-7">
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="p-4 rounded-xl bg-white shadow">
              <div className="text-xs text-slate-500">Latest Revenue</div>
              <div className="text-xl font-semibold">${latest.value.toLocaleString()}</div>
              <div className={`text-sm mt-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>{change >=0 ? '+' : ''}{change}% vs prev</div>
            </div>

            <div className="p-4 rounded-xl bg-white shadow">
              <div className="text-xs text-slate-500">Average (12 pts)</div>
              <div className="text-xl font-semibold">${avg.toLocaleString()}</div>
              <div className="text-sm mt-1 text-slate-500">Window: last 24s (sim)</div>
            </div>

            <div className="p-4 rounded-xl bg-white shadow">
              <div className="text-xs text-slate-500">Subscribers</div>
              <div className="text-xl font-semibold">{role === 'READONLY' ? 'Limited' : '1.2k'}</div>
              <div className="text-sm mt-1 text-slate-500">Active realtime connections</div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white shadow">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-semibold">Live Metric — orders_revenue</h3>
                <div className="text-xs text-slate-500">Updated every 2s (simulated)</div>
              </div>
              <div className="text-sm text-slate-600">Role view: <strong className="ml-1">{role}</strong></div>
            </div>

            {/* Simple inline chart (SVG) */}
            <div className="w-full h-48">
              <svg viewBox="0 0 400 120" className="w-full h-full">
                <defs>
                  <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopOpacity="0.25" />
                    <stop offset="100%" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* x axis: 12 points */}
                {(() => {
                  const max = Math.max(...points.map(p => p.value));
                  const min = Math.min(...points.map(p => p.value));
                  const range = Math.max(1, max - min);
                  return points.map((p, i) => {
                    const x = 20 + (i * ((360) / (points.length - 1)));
                    const y = 10 + ((max - p.value) / range) * 90;
                    return <circle key={i} cx={x} cy={y} r={3} fill="#0ea5e9" />;
                  });
                })()}

                {/* polyline */}
                {(() => {
                  const max = Math.max(...points.map(p => p.value));
                  const min = Math.min(...points.map(p => p.value));
                  const range = Math.max(1, max - min);
                  const d = points.map((p, i) => {
                    const x = 20 + (i * ((360) / (points.length - 1)));
                    const y = 10 + ((max - p.value) / range) * 90;
                    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
                  }).join(' ');
                  return <path d={d} fill="none" stroke="#0ea5e9" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />;
                })()}

              </svg>
            </div>

            <div className="mt-3 text-xs text-slate-500">Latest point: {new Date(latest.timestamp).toLocaleTimeString()}</div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-white shadow">
              <h4 className="font-semibold mb-2">Dashboard Widgets (sample)</h4>
              <ul className="text-sm text-slate-600 list-disc pl-5">
                <li>KPI Card — Revenue (field-level: no PII)</li>
                <li>Line Chart — orders_revenue (subscription updates)</li>
                <li>Table — last 100 orders (paginated)</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-white shadow">
              <h4 className="font-semibold mb-2">Actions</h4>
              <div className="flex gap-2">
                <button onClick={() => copyToClipboard(graphqlSDL)} className="px-3 py-2 bg-sky-600 text-white rounded">Copy SDL</button>
                <button onClick={() => copyToClipboard(serverSnippet)} className="px-3 py-2 bg-slate-700 text-white rounded">Copy Server Snippet</button>
              </div>
              <div className="mt-3 text-xs text-slate-500">Tip: switch roles to see RBAC masking in action.</div>
            </div>
          </div>
        </section>

        {/* Right column: Schema, RBAC, Security */}
        <aside className="col-span-5 space-y-4">
          <div className="p-4 rounded-xl bg-white shadow">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold">GraphQL Schema (SDL)</h3>
                <div className="text-xs text-slate-500">Editable / copyable schema for your API.</div>
              </div>
              <button onClick={() => copyToClipboard(graphqlSDL)} className="text-xs px-2 py-1 bg-emerald-600 text-white rounded">Copy</button>
            </div>
            <pre className="mt-3 p-3 rounded bg-slate-900 text-slate-100 text-xs overflow-auto max-h-56">
              {graphqlSDL}
            </pre>
          </div>

          <div className="p-4 rounded-xl bg-white shadow">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">RBAC Matrix</h3>
              <div className="text-xs text-slate-500">Role: {role}</div>
            </div>

            <table className="w-full mt-3 text-sm border-collapse">
              <thead>
                <tr className="text-left text-xs text-slate-500">
                  <th className="pb-2">Role</th>
                  <th className="pb-2">View</th>
                  <th className="pb-2">Edit</th>
                  <th className="pb-2">Ingest</th>
                  <th className="pb-2">Sensitive</th>
                  <th className="pb-2">Export</th>
                </tr>
              </thead>
              <tbody>
                {rbacMatrix.map(r => (
                  <tr key={r.role} className="align-top border-t">
                    <td className="py-2 font-medium">{r.role}</td>
                    <td className="py-2">{r.view ? '✅' : '—'}</td>
                    <td className="py-2">{r.edit ? '✅' : '—'}</td>
                    <td className="py-2">{r.ingest ? '✅' : '—'}</td>
                    <td className="py-2">{r.viewSensitive ? '✅' : '—'}</td>
                    <td className="py-2">{r.export ? '✅' : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-3 text-xs text-slate-500">Field-level masking example: PII columns hidden for non-admins.</div>
          </div>

          <div className="p-4 rounded-xl bg-white shadow">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Security Rules</h3>
              <button onClick={() => copyToClipboard(securityRules.map(s => s.title).join('\n'))} className="text-xs px-2 py-1 bg-indigo-600 text-white rounded">Copy list</button>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {securityRules.map(s => (
                <li key={s.id} className="p-2 rounded border-l-4 border-slate-200"> 
                  <div className="font-medium">{s.title}</div>
                  <div className="text-xs text-slate-500">{s.desc}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-white shadow">
            <h3 className="font-semibold">Server Snippets</h3>
            <pre className="mt-2 p-3 rounded bg-slate-900 text-slate-100 text-xs overflow-auto max-h-48">{serverSnippet}</pre>
            <div className="mt-2 flex gap-2">
              <button onClick={() => copyToClipboard(serverSnippet)} className="px-3 py-2 bg-sky-600 text-white rounded">Copy</button>
              <button onClick={() => alert('Open README / Boilerplate generation not implemented in prototype')} className="px-3 py-2 bg-slate-500 text-white rounded">Generate Boilerplate</button>
            </div>
          </div>

        </aside>
      </main>

      <footer className="mt-6 text-xs text-slate-500">Prototype — not connected to backend. Use as a blueprint to implement the real dashboard (React + Apollo + Node.js + MongoDB).</footer>
    </div>
  );
}
