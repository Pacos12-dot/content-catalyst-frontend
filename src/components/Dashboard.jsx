import { useState } from "react";
import { apiClient } from "../lib/apiClient";

const tones = [
  { value: "Profesionální", label: "Profesionální" },
  { value: "Hravý", label: "Hravý" },
  { value: "Motivační", label: "Motivační" },
];

function Card({ title, text }) {
  function handleCopy() {
    navigator.clipboard.writeText(text || "");
  }
  return (
    <div className="bg-white rounded-xl shadow p-4 space-y-2 border">
      <div className="font-semibold">{title}</div>
      <pre className="whitespace-pre-wrap text-sm text-gray-800">{text}</pre>
      <button
        onClick={handleCopy}
        className="text-sm bg-gray-900 text-white px-3 py-2 rounded-lg hover:bg-black"
      >
        Kopírovat
      </button>
    </div>
  );
}

export default function Dashboard({ user }) {
  const [inputText, setInputText] = useState("");
  const [tone, setTone] = useState(tones[0].value);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function handleGenerate() {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const resp = await apiClient.post(
        "/api/generate",
        { inputText, tone },
        { headers: { "x-user-id": user.id } }
      );
      setResult(resp.data);
    } catch (err) {
      setError(err?.response?.data?.error || err.message || "Chyba generování");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-white rounded-xl shadow p-4 border space-y-3">
        <label className="block text-sm font-medium text-gray-700">Vstupní obsah</label>
        <textarea
          className="w-full min-h-[180px] border rounded-lg p-3 focus:outline-none focus:ring"
          placeholder="Vlož dlouhý text (blog, přepis podcastu, ... )"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
        />
        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-600">Tone</label>
          <select
            className="border rounded-lg px-3 py-2"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
          >
            {tones.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <button
            onClick={handleGenerate}
            disabled={loading || !inputText.trim()}
            className="ml-auto bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Generuji..." : "Generovat obsah"}
          </button>
        </div>
        {error && <div className="text-sm text-red-600">{error}</div>}
      </div>

      {result && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card title="LinkedIn" text={result.linkedin} />
          <Card title="Twitter" text={result.twitter} />
          <Card title="Instagram" text={result.instagram} />
          <Card title="Newsletter" text={result.newsletter} />
        </div>
      )}
    </div>
  );
}


