import { useState, useEffect } from "react";
import axios from "axios";
import {
  Activity, AlertTriangle, Cpu, Gauge, Thermometer,
  Waves, Wind, RotateCw, Zap, ShieldCheck, History,
  TrendingUp, Trash2
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, LineChart, Line
} from "recharts";

const API = "http://127.0.0.1:8000";

const initialSensors = {
  temperature: 75,
  vibration: 3,
  pressure: 95,
  rpm: 1400,
};

const sensorConfig = [
  { key: "temperature", label: "Temperature", unit: "°C", icon: Thermometer, min: -50, max: 150, step: 0.1 },
  { key: "vibration", label: "Vibration", unit: "mm/s", icon: Waves, min: 0, max: 15, step: 0.1 },
  { key: "pressure", label: "Pressure", unit: "PSI", icon: Wind, min: 0, max: 150, step: 0.1 },
  { key: "rpm", label: "Motor Speed", unit: "RPM", icon: RotateCw, min: 0, max: 3000, step: 10 },
];

function App() {
  const [sensors, setSensors] = useState(initialSensors);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [selectedPrediction, setSelectedPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadHistory = async () => {
    try {
      const response = await axios.get(`${API}/api/v1/history?limit=20`);

      const entries = response.data.map((record) => ({
        id: record.id,
        time: new Date(record.created_at).toLocaleString(),
        prediction: record.prediction,
        risk: record.risk_level,
        probability: record.failure_probability,
        health: record.machine_health,
        readings: {
          temperature: record.temperature,
          vibration: record.vibration,
          pressure: record.pressure,
          rpm: record.rpm,
        },
        recommendation: record.recommendation,
      }));

      setHistory(entries);
    } catch (err) {
      setError("Unable to load saved prediction history.");
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const updateSensor = (key, value) => {
    setSensors((previous) => ({ ...previous, [key]: Number(value) }));
  };

  const runPrediction = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.post(`${API}/api/v1/predict`, sensors);
      const prediction = response.data;

      setResult(prediction);

      await loadHistory();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to connect to PredictIQ API. Check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const riskColors = {
    CRITICAL: "text-red-400 border-red-500/30 bg-red-500/10",
    HIGH: "text-orange-400 border-orange-500/30 bg-orange-500/10",
    MODERATE: "text-yellow-400 border-yellow-500/30 bg-yellow-500/10",
    LOW: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  };

  const sensorChartData = sensorConfig.map((sensor) => ({
    name: sensor.label,
    level: Math.max(
      0,
      Math.min(
        100,
        ((sensors[sensor.key] - sensor.min) / (sensor.max - sensor.min)) * 100
      )
    ),
  }));

  const trendData = history.map((entry, index) => ({
    name: `#${index + 1}`,
    probability: entry.probability,
  }));

  const criticalCount = history.filter(
    (entry) => entry.risk === "CRITICAL"
  ).length;

  const averageRisk = history.length
    ? (
        history.reduce((sum, entry) => sum + entry.probability, 0) /
        history.length
      ).toFixed(1)
    : "0.0";

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-100">
      <header className="border-b border-slate-800 bg-[#0d1525]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-500/15 p-3 text-cyan-400">
              <Activity size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">PredictIQ</h1>
              <p className="text-xs text-slate-400">
                AI Predictive Maintenance Platform
              </p>
            </div>
          </div>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-400">
            ● Dashboard Online
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-6 py-9">
        <section>
          <p className="text-sm font-semibold tracking-widest text-cyan-400">
            INDUSTRIAL INTELLIGENCE
          </p>
          <h2 className="mt-2 text-3xl font-bold">
            Machine Health Dashboard
          </h2>
          <p className="mt-2 text-slate-400">
            Monitor machine sensors and predict potential equipment failures.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "ML Algorithm", value: "Random Forest", icon: Cpu },
            { label: "Sensor Parameters", value: "4 Inputs", icon: Gauge },
            { label: "Test Accuracy*", value: "100%", icon: ShieldCheck },
            { label: "Predictions Run", value: history.length, icon: Activity },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5">
              <item.icon className="mb-4 text-cyan-400" size={24} />
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className="mt-2 text-xl font-semibold">{item.value}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-5">
          <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-6 lg:col-span-3">
            <div className="mb-7">
              <h3 className="text-xl font-semibold">Sensor Configuration</h3>
              <p className="mt-1 text-sm text-slate-400">
                Adjust readings to simulate machine conditions.
              </p>
            </div>

            <div className="space-y-7">
              {sensorConfig.map((sensor) => (
                <div key={sensor.key}>
                  <div className="mb-3 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm text-slate-300">
                      <sensor.icon size={18} className="text-cyan-400" />
                      {sensor.label}
                    </label>
                    <span className="font-semibold text-cyan-300">
                      {sensors[sensor.key]} {sensor.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={sensor.min}
                    max={sensor.max}
                    step={sensor.step}
                    value={sensors[sensor.key]}
                    onChange={(e) => updateSensor(sensor.key, e.target.value)}
                    className="w-full cursor-pointer accent-cyan-400"
                  />
                  <div className="mt-1 flex justify-between text-xs text-slate-500">
                    <span>{sensor.min}</span>
                    <span>{sensor.max} {sensor.unit}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={runPrediction}
                disabled={loading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
              >
                <Zap size={18} />
                {loading ? "Analyzing..." : "Run AI Prediction"}
              </button>
              <button
                onClick={() => {
                  setSensors(initialSensors);
                  setResult(null);
                  setError("");
                }}
                className="rounded-xl border border-slate-700 px-5 py-3 hover:bg-slate-800"
              >
                Reset
              </button>
            </div>

            {error && (
              <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-6 lg:col-span-2">
            <h3 className="text-xl font-semibold">AI Prediction Result</h3>
            <p className="mt-1 text-sm text-slate-400">
              Machine failure risk assessment
            </p>

            {!result ? (
              <div className="flex min-h-80 flex-col items-center justify-center text-center">
                <div className="rounded-full bg-cyan-500/10 p-5 text-cyan-400">
                  <Gauge size={40} />
                </div>
                <p className="mt-5 font-semibold">Awaiting prediction</p>
                <p className="mt-2 max-w-xs text-sm text-slate-400">
                  Configure your sensor readings and run the AI prediction.
                </p>
              </div>
            ) : (
              <div className="mt-7 space-y-6">
                <div className="text-center">
                  <p className="text-sm text-slate-400">Machine Health Score</p>
                  <p className={`mt-2 text-6xl font-bold ${
                    result.machine_health < 40 ? "text-red-400" : "text-emerald-400"
                  }`}>
                    {result.machine_health}%
                  </p>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${
                      result.machine_health < 40 ? "bg-red-500" : "bg-emerald-400"
                    }`}
                    style={{ width: `${result.machine_health}%` }}
                  />
                </div>

                <div className={`rounded-xl border p-4 ${
                  riskColors[result.risk_level] || riskColors.LOW
                }`}>
                  <p className="text-xs font-semibold tracking-wider">PREDICTION</p>
                  <p className="mt-2 text-2xl font-bold">{result.prediction}</p>
                  <p className="mt-3 text-sm">
                    Risk level: <strong>{result.risk_level}</strong>
                  </p>
                  <p className="mt-1 text-sm">
                    Failure probability: <strong>{result.failure_probability}%</strong>
                  </p>
                </div>

                <div className="rounded-xl border border-slate-700 bg-slate-900/50 p-4">
                  <div className="flex items-center gap-2 text-cyan-400">
                    {result.risk_level === "CRITICAL" || result.risk_level === "HIGH"
                      ? <AlertTriangle size={18} />
                      : <ShieldCheck size={18} />}
                    <span className="text-sm font-semibold">
                      Maintenance Recommendation
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {result.recommendation}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-6">
            <div className="mb-5">
              <h3 className="flex items-center gap-2 text-lg font-semibold">
                <Activity className="text-cyan-400" size={20} />
                Current Sensor Analytics
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Current readings as a percentage of each slider's configured range.
              </p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sensorChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid stroke="#263449" strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8" }} />
                  <Tooltip
                    contentStyle={{ background: "#0d1525", border: "1px solid #334155", borderRadius: 10 }}
                    formatter={(value) => [`${Number(value).toFixed(1)}%`, "Range used"]}
                  />
                  <Bar dataKey="level" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-6">
            <div className="mb-5">
              <h3 className="flex items-center gap-2 text-lg font-semibold">
                <TrendingUp className="text-cyan-400" size={20} />
                Failure Risk Trend
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Failure probability across your recent predictions.
              </p>
            </div>
            <div className="h-64">
              {history.length < 1 ? (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  Run predictions to generate your risk trend.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 10, right: 15, left: -15, bottom: 5 }}>
                    <CartesianGrid stroke="#263449" strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fill: "#94a3b8" }} />
                    <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8" }} />
                    <Tooltip
                      contentStyle={{ background: "#0d1525", border: "1px solid #334155", borderRadius: 10 }}
                      formatter={(value) => [`${value}%`, "Failure probability"]}
                    />
                    <Line
                      type="monotone"
                      dataKey="probability"
                      stroke="#22d3ee"
                      strokeWidth={3}
                      dot={{ fill: "#22d3ee", r: 4 }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-[#111c2e] p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-xl font-semibold">
                <History className="text-cyan-400" size={21} />
                Prediction History
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Latest saved predictions from the SQLite database.
              </p>
            </div>
            <button
              onClick={loadHistory}
              disabled={history.length === 0}
              className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-40"
            >
              <History size={15} />
              Refresh History
            </button>
          </div>

          <div className="mb-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-900/60 p-4">
              <p className="text-xs text-slate-400">Total Predictions</p>
              <p className="mt-2 text-2xl font-bold">{history.length}</p>
            </div>
            <div className="rounded-xl bg-slate-900/60 p-4">
              <p className="text-xs text-slate-400">Critical Predictions</p>
              <p className="mt-2 text-2xl font-bold text-red-400">{criticalCount}</p>
            </div>
            <div className="rounded-xl bg-slate-900/60 p-4">
              <p className="text-xs text-slate-400">Average Failure Probability</p>
              <p className="mt-2 text-2xl font-bold text-cyan-300">{averageRisk}%</p>
            </div>
          </div>

          {history.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No predictions yet. Run your first AI prediction above.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="border-b border-slate-700 text-xs text-slate-400">
                  <tr>
                    <th className="px-3 py-3">Time</th>
                    <th className="px-3 py-3">Prediction</th>
                    <th className="px-3 py-3">Risk</th>
                    <th className="px-3 py-3">Failure Probability</th>
                    <th className="px-3 py-3">Machine Health</th>
                    <th className="px-3 py-3">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {[...history].reverse().map((entry) => (
                    <tr key={entry.id} className="border-b border-slate-800 last:border-0">
                      <td className="px-3 py-4 text-slate-400">{entry.time}</td>
                      <td className="px-3 py-4 font-semibold">{entry.prediction}</td>
                      <td className={`px-3 py-4 font-semibold ${
                        entry.risk === "CRITICAL" ? "text-red-400" :
                        entry.risk === "HIGH" ? "text-orange-400" :
                        entry.risk === "MODERATE" ? "text-yellow-400" : "text-emerald-400"
                      }`}>
                        {entry.risk}
                      </td>
                      <td className="px-3 py-4">{entry.probability}%</td>
                      <td className="px-3 py-4">{entry.health}%</td>
                      <td className="px-3 py-4">
                        <button
                          onClick={() => setSelectedPrediction(entry)}
                          className="rounded-lg border border-cyan-500/30 px-3 py-2 text-xs font-semibold text-cyan-400 hover:bg-cyan-500/10"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selectedPrediction && (
          <section className="rounded-2xl border border-cyan-500/20 bg-[#111c2e] p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-semibold">Prediction Details</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Record #{selectedPrediction.id} ? {selectedPrediction.time}
                </p>
              </div>
              <button
                onClick={() => setSelectedPrediction(null)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
              >
                Close Details
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Temperature", value: selectedPrediction.readings.temperature, unit: "?C" },
                { label: "Vibration", value: selectedPrediction.readings.vibration, unit: "mm/s" },
                { label: "Pressure", value: selectedPrediction.readings.pressure, unit: "PSI" },
                { label: "Motor Speed", value: selectedPrediction.readings.rpm, unit: "RPM" },
              ].map((sensor) => (
                <div key={sensor.label} className="rounded-xl bg-slate-900/60 p-4">
                  <p className="text-sm text-slate-400">{sensor.label}</p>
                  <p className="mt-2 text-xl font-semibold text-cyan-300">
                    {sensor.value} {sensor.unit}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-900/60 p-4">
                <p className="text-sm text-slate-400">Prediction</p>
                <p className="mt-2 font-bold">{selectedPrediction.prediction}</p>
              </div>
              <div className="rounded-xl bg-slate-900/60 p-4">
                <p className="text-sm text-slate-400">Risk Level</p>
                <p className={`mt-2 font-bold ${
                  riskColors[selectedPrediction.risk]?.split(" ")[0] || "text-slate-200"
                }`}>
                  {selectedPrediction.risk}
                </p>
              </div>
              <div className="rounded-xl bg-slate-900/60 p-4">
                <p className="text-sm text-slate-400">Failure Probability</p>
                <p className="mt-2 font-bold">{selectedPrediction.probability}%</p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-slate-700 p-4">
              <p className="text-sm font-semibold text-cyan-400">
                Maintenance Recommendation
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {selectedPrediction.recommendation || "No recommendation available."}
              </p>
            </div>
          </section>
        )}

        <footer className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
          PredictIQ · AI-Powered Predictive Maintenance · *100% test accuracy on synthetic data; not real-world validation.
        </footer>
      </main>
    </div>
  );
}

export default App;
