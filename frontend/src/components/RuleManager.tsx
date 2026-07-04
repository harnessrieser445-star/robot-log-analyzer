import { useState, useEffect } from 'react';

interface Rule {
  name: string;
  pattern: string;
  description: string;
  severity: string;
  category: string;
  enabled: boolean;
}

export default function RuleManager() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [activeCat, setActiveCat] = useState<string>('all');

  useEffect(() => {
    fetch('/api/rules')
      .then((r) => r.json())
      .then((d) => setRules(d.rules || []))
      .catch(() => {});
  }, []);

  const categories = ['all', ...new Set(rules.map((r) => r.category))];
  const filtered = activeCat === 'all' ? rules : rules.filter((r) => r.category === activeCat);

  const toggleRule = async (name: string, enabled: boolean) => {
    setRules((prev) =>
      prev.map((r) => (r.name === name ? { ...r, enabled } : r))
    );
    await fetch(`/api/rules/toggle?name=${encodeURIComponent(name)}&enabled=${enabled}`, {
      method: 'POST',
    }).catch(() => {});
  };

  return (
    <section>
      <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">Rule Manager</h2>

      <div className="flex gap-2 mb-4 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCat(cat)}
            className={`px-3 py-1 text-xs rounded-full transition-colors ${
              activeCat === cat
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {filtered.map((rule) => (
          <div
            key={rule.name}
            className="flex items-center justify-between px-4 py-2.5 border border-gray-100 rounded-lg"
          >
            <div>
              <span className="text-sm text-gray-900">{rule.description}</span>
              <span className="text-xs text-gray-400 ml-2">{rule.category}</span>
            </div>
            <button
              onClick={() => toggleRule(rule.name, !rule.enabled)}
              className={`relative w-9 h-5 rounded-full transition-colors ${
                rule.enabled ? 'bg-gray-900' : 'bg-gray-200'
              }`}
            >
              <span
                className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                  rule.enabled ? 'left-4' : 'left-0.5'
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
