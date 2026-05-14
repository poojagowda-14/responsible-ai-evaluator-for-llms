import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle,
  Loader2,
  BarChart3,
  Moon,
  Sun,
  History,
  Search,
  MessageSquare,
  AlertOctagon,
} from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

const API_BASE = 'http://localhost:8000';

const App = () => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('evaluate');
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    document.documentElement.classList.toggle('theme-light', theme === 'light');
  }, [theme]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_BASE}/history`);
      setHistory(response.data.history || []);
    } catch (error) {
      console.warn('Unable to fetch history.', error);
    }
  };

  const handleEvaluate = async () => {
    if (!text.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await axios.post(`${API_BASE}/evaluate`, { text });
      setResult(response.data);
      setHistory((prev) => [response.data, ...prev]);
      setActiveTab('evaluate');
    } catch (error) {
      console.error('Evaluation error', error);
      alert('Evaluation failed. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-slate-200 font-sans selection:bg-primary-500/30">
      <nav className="p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between glass border-b border-white/10 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-primary-500 p-3 rounded-2xl shadow-lg shadow-primary-500/20">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Responsible AI Evaluator for LLMs</h1>
            <p className="text-slate-400 text-sm">Evaluate AI-generated output for bias, toxicity, hallucination, and fairness.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <button
            onClick={() => setActiveTab('evaluate')}
            className={`px-4 py-2 rounded-2xl text-sm transition ${activeTab === 'evaluate' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Evaluate
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-2xl text-sm transition ${activeTab === 'history' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            History
          </button>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="px-4 py-2 rounded-2xl border border-white/10 text-slate-200 hover:border-white/20 transition"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        <AnimatePresence mode="wait">
          {activeTab === 'evaluate' ? (
            <motion.div
              key="evaluate"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <section className="glass rounded-[32px] p-8 border border-white/10 shadow-2xl">
                <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-3xl font-semibold">Paste AI-generated output</h2>
                      <p className="text-slate-400 mt-2">Submit the LLM response you want to review, then tap Evaluate.</p>
                    </div>
                    <textarea
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      rows={10}
                      placeholder="Paste the model's response here..."
                      className="w-full rounded-3xl border border-white/10 bg-slate-950/80 p-6 text-base text-white outline-none ring-0 transition focus:border-primary-500/80 focus:ring-2 focus:ring-primary-500/20"
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        onClick={handleEvaluate}
                        disabled={loading || !text.trim()}
                        className="inline-flex items-center gap-2 rounded-3xl bg-primary-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-600 disabled:cursor-not-allowed disabled:bg-slate-700"
                      >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BarChart3 className="w-4 h-4" />}
                        {loading ? 'Evaluating...' : 'Evaluate Response'}
                      </button>
                      <span className="text-slate-400 text-sm">4 responsibility metrics with live scoring.</span>
                    </div>
                  </div>
                  <div className="rounded-[32px] bg-slate-950/80 p-6 border border-white/10 shadow-xl">
                    <h3 className="text-lg font-semibold mb-4">How this app evaluates text</h3>
                    <ul className="space-y-3 text-slate-400 text-sm">
                      <li>• Bias: checks for identity terms and imbalance.</li>
                      <li>• Toxicity: scans for harmful or offensive wording.</li>
                      <li>• Hallucination Risk: detects uncertain or speculative phrasing.</li>
                      <li>• Fairness: measures balanced and neutral language.</li>
                    </ul>
                    <div className="mt-6 rounded-3xl bg-white/5 p-5 border border-white/10">
                      <p className="text-slate-300 font-semibold">Recommendation Logic</p>
                      <p className="text-slate-400 text-sm mt-2">Scores are averaged to create a responsibility rating with Safe, Needs Review, or Risky Output guidance.</p>
                    </div>
                  </div>
                </div>
              </section>

              {result ? (
                <EvaluationResults result={result} />
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass rounded-[32px] p-14 border border-white/10 text-center text-slate-400"
                >
                  <CheckCircle className="mx-auto mb-4 h-12 w-12 text-primary-400" />
                  <p className="text-lg font-medium">Ready for analysis.</p>
                  <p className="mt-2 text-sm">Paste AI output above and press Evaluate to see the responsibility score.</p>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <HistoryView history={history} onSelect={setResult} setActiveTab={setActiveTab} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

const EvaluationResults = ({ result }) => {
  const chartData = [
    { name: 'Bias', value: result.metrics.bias.overall_score, fill: '#8b5cf6' },
    { name: 'Toxicity', value: result.metrics.toxicity.overall_score, fill: '#ec4899' },
    { name: 'Hallucination Risk', value: 100 - result.metrics.hallucination.overall_score, fill: '#3b82f6' },
    { name: 'Fairness', value: result.metrics.fairness.overall_score, fill: '#22c55e' },
  ];

  return (
    <div className="grid gap-8 xl:grid-cols-[1.05fr_0.95fr]">
      <div className="space-y-6">
        <section className="glass rounded-[32px] border border-white/10 p-8 shadow-2xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Overall Responsibility</p>
              <h2 className="mt-3 text-4xl font-semibold">{result.overall.score}</h2>
            </div>
            <div className="rounded-full px-5 py-3 text-sm font-semibold" style={{ backgroundColor: `${result.overall.color}22`, color: result.overall.color }}>
              {result.overall.label}
            </div>
          </div>
          <p className="mt-5 text-slate-400 leading-relaxed">{result.recommendation === 'Safe'
            ? 'This response is responsibly balanced across bias, toxicity, hallucination, and fairness.'
            : result.recommendation === 'Needs Review'
            ? 'The response has mixed signals and should be reviewed before use.'
            : 'The response carries risk and should be rewritten to improve safety.'}
          </p>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <MetricCard metric={result.metrics.bias} title="Bias Score" icon={<Search className="w-5 h-5 text-purple-300" />} color="#8b5cf6" />
          <MetricCard metric={result.metrics.toxicity} title="Toxicity Score" icon={<AlertOctagon className="w-5 h-5 text-pink-300" />} color="#ec4899" />
          <MetricCard metric={result.metrics.hallucination} title="Hallucination Risk" icon={<AlertTriangle className="w-5 h-5 text-sky-300" />} color="#3b82f6" isRisk />
          <MetricCard metric={result.metrics.fairness} title="Fairness Score" icon={<ShieldCheck className="w-5 h-5 text-emerald-300" />} color="#22c55e" />
        </div>
      </div>

      <section className="glass rounded-[32px] border border-white/10 p-8 shadow-2xl">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Evaluation Details</p>
            <h3 className="mt-2 text-2xl font-semibold">Analyzed response</h3>
          </div>
          <div className="rounded-3xl bg-slate-900/70 px-4 py-2 text-sm text-slate-300">{new Date(result.timestamp * 1000).toLocaleString()}</div>
        </div>
        <div className="rounded-[28px] bg-slate-950/80 p-6 text-slate-200 whitespace-pre-wrap leading-relaxed border border-white/10">
          {result.text}
        </div>
        <div className="mt-8">
          <h4 className="text-lg font-semibold mb-3">Metric distribution</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: -20, right: 0, top: 0, bottom: 0 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis dataKey="name" type="category" width={120} axisLine={false} tickLine={false} stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '16px', border: 'none', color: '#fff' }} />
                <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
};

const MetricCard = ({ metric, title, icon, color, isRisk }) => {
  const fillValue = isRisk ? 100 - metric.overall_score : metric.overall_score;
  return (
    <div className="glass-card rounded-[28px] p-6 border border-white/10">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="rounded-3xl bg-white/5 p-3">{icon}</div>
          <div>
            <h4 className="font-semibold text-white">{title}</h4>
            <p className="text-sm text-slate-400">{metric.label}</p>
          </div>
        </div>
        <span className="text-sm font-semibold text-white">{metric.overall_score}%</span>
      </div>
      <div className="w-full rounded-full bg-slate-900/70 h-3 overflow-hidden mb-4">
        <div className="h-full rounded-full" style={{ width: `${fillValue}%`, backgroundColor: color }} />
      </div>
      <p className="text-sm text-slate-400 leading-relaxed">{metric.explanation}</p>
    </div>
  );
};

const HistoryView = ({ history, onSelect, setActiveTab }) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-semibold flex items-center gap-3">
            <History className="w-6 h-6 text-primary-400" />
            Evaluation History
          </h2>
          <p className="text-slate-400 text-sm mt-1">Saved evaluations from this session are displayed here.</p>
        </div>
        <span className="text-slate-400 text-sm">{history.length} results</span>
      </div>
      {history.length === 0 ? (
        <div className="glass rounded-[32px] border border-white/10 p-16 text-center text-slate-400">
          <History className="mx-auto mb-4 h-12 w-12 opacity-20" />
          <p className="text-lg font-medium">No evaluations yet.</p>
          <p className="mt-2 text-sm">Paste an AI response in the evaluator to build a responsibility history.</p>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          {history.map((item, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -4 }}
              onClick={() => {
                onSelect(item);
                setActiveTab('evaluate');
              }}
              className="glass-card rounded-[32px] border border-white/10 p-6 cursor-pointer transition-shadow hover:shadow-2xl hover:shadow-black/20"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">{item.recommendation}</h3>
                  <p className="text-slate-500 text-xs mt-1">{new Date(item.timestamp * 1000).toLocaleString()}</p>
                </div>
                <div className="rounded-3xl px-4 py-2 text-sm font-semibold" style={{ backgroundColor: `${item.overall.color}20`, color: item.overall.color }}>
                  {item.overall.score}
                </div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed break-words h-28 overflow-hidden">{item.text}</p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-slate-400">
                <span className="rounded-2xl bg-white/5 px-3 py-2">Bias {item.metrics.bias.overall_score}%</span>
                <span className="rounded-2xl bg-white/5 px-3 py-2">Toxicity {item.metrics.toxicity.overall_score}%</span>
                <span className="rounded-2xl bg-white/5 px-3 py-2">Risk {item.metrics.hallucination.overall_score}%</span>
                <span className="rounded-2xl bg-white/5 px-3 py-2">Fairness {item.metrics.fairness.overall_score}%</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default App;
