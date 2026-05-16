'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

interface SetupStatus {
  hasOpenAI: boolean;
  hasApify: boolean;
  openaiHint: string | null;
  apifyHint: string | null;
}

export default function SetupPage() {
  const router = useRouter();

  const [openaiKey, setOpenaiKey] = useState('');
  const [apifyToken, setApifyToken] = useState('');
  const [showOpenai, setShowOpenai] = useState(false);
  const [showApify, setShowApify] = useState(false);

  const [status, setStatus] = useState<SetupStatus | null>(null);

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'ok' | 'fail' | null>(null);
  const [testError, setTestError] = useState<string>('');

  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/setup')
      .then((r) => r.json())
      .then((data: SetupStatus) => setStatus(data))
      .catch(() => setStatus({ hasOpenAI: false, hasApify: false, openaiHint: null, apifyHint: null }));
  }, []);

  const canSubmit = openaiKey.trim().startsWith('sk-') && !saving;

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    setTestError('');
    try {
      const r = await fetch('/api/setup/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ openaiKey: openaiKey.trim() }),
      });
      const j = await r.json();
      if (j.ok) {
        setTestResult('ok');
      } else {
        setTestResult('fail');
        setTestError(j.error || 'No se pudo conectar');
      }
    } catch (err) {
      setTestResult('fail');
      setTestError(err instanceof Error ? err.message : 'Error de red');
    } finally {
      setTesting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const r = await fetch('/api/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          openaiKey: openaiKey.trim(),
          apifyToken: apifyToken.trim(),
        }),
      });
      if (!r.ok) {
        const j = await r.json();
        setError(j.error || 'Error guardando la configuración');
        return;
      }
      router.push('/');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm('¿Borrar las claves guardadas? Tendrás que volver a introducirlas para usar la app.')) return;
    setResetting(true);
    try {
      await fetch('/api/setup', { method: 'DELETE' });
      setOpenaiKey('');
      setApifyToken('');
      setStatus({ hasOpenAI: false, hasApify: false, openaiHint: null, apifyHint: null });
      setTestResult(null);
    } finally {
      setResetting(false);
    }
  };

  const isReconfiguring = status?.hasOpenAI === true;

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-2xl">
        <header className="mb-8 text-center">
          <h1
            className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
            style={{ fontFamily: "'Clash Display', sans-serif" }}
          >
            Generador de Carruseles Virales
          </h1>
          <p className="mt-2 text-gray-600">
            {isReconfiguring ? 'Actualiza tus claves API' : 'Configura tus claves API para empezar'}
          </p>
        </header>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 space-y-6">
          {/* OpenAI */}
          <section>
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <label htmlFor="openai" className="block text-sm font-semibold text-gray-900">
                OpenAI API Key <span className="text-red-500">*</span>
              </label>
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline"
              >
                ¿De dónde la saco? →
              </a>
            </div>
            <div className="relative">
              <input
                id="openai"
                type={showOpenai ? 'text' : 'password'}
                value={openaiKey}
                onChange={(e) => {
                  setOpenaiKey(e.target.value);
                  setTestResult(null);
                }}
                placeholder={status?.openaiHint ? `Actual: ${status.openaiHint}` : 'sk-proj-...'}
                autoComplete="off"
                spellCheck={false}
                className="w-full px-4 py-3 pr-20 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-mono"
              />
              <button
                type="button"
                onClick={() => setShowOpenai((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-800"
              >
                {showOpenai ? 'Ocultar' : 'Ver'}
              </button>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={handleTest}
                disabled={!openaiKey.trim().startsWith('sk-') || testing}
                className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {testing ? 'Probando…' : 'Probar conexión'}
              </button>
              {testResult === 'ok' && (
                <span className="text-xs text-green-700 font-medium">✓ Conexión OK</span>
              )}
              {testResult === 'fail' && (
                <span className="text-xs text-red-700 font-medium" title={testError}>
                  ✗ Falló{testError ? `: ${testError}` : ''}
                </span>
              )}
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Tus créditos de OpenAI se consumen al generar imágenes. La clave se guarda solo en tu ordenador.
            </p>
          </section>

          <hr className="border-gray-200" />

          {/* Apify */}
          <section>
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <label htmlFor="apify" className="block text-sm font-semibold text-gray-900">
                Apify API Token <span className="text-gray-400 font-normal">(opcional)</span>
              </label>
              <a
                href="https://console.apify.com/account/integrations"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline"
              >
                ¿De dónde lo saco? →
              </a>
            </div>
            <div className="relative">
              <input
                id="apify"
                type={showApify ? 'text' : 'password'}
                value={apifyToken}
                onChange={(e) => setApifyToken(e.target.value)}
                placeholder={status?.apifyHint ? `Actual: ${status.apifyHint}` : 'apify_api_...'}
                autoComplete="off"
                spellCheck={false}
                className="w-full px-4 py-3 pr-20 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-mono"
              />
              <button
                type="button"
                onClick={() => setShowApify((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-800"
              >
                {showApify ? 'Ocultar' : 'Ver'}
              </button>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Solo necesario para los modos <strong>Escrapear Instagram</strong>, <strong>Escrapear TikTok</strong> y <strong>Analizar</strong>. Puedes dejarlo vacío y añadirlo después.
            </p>
          </section>

          {error && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              disabled={!canSubmit}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
            >
              {saving ? 'Guardando…' : isReconfiguring ? 'Actualizar y volver' : 'Guardar y empezar'}
            </button>
            {isReconfiguring && (
              <button
                type="button"
                onClick={handleReset}
                disabled={resetting}
                className="px-6 py-3 bg-white text-red-700 font-medium rounded-lg border border-red-200 hover:bg-red-50 disabled:opacity-50"
              >
                {resetting ? 'Borrando…' : 'Resetear claves'}
              </button>
            )}
          </div>
        </form>

        <footer className="mt-6 text-center text-xs text-gray-500">
          La configuración se guarda en <code className="px-1.5 py-0.5 bg-gray-100 rounded font-mono">config.local.json</code> dentro de la carpeta del proyecto. Nadie más tiene acceso a tus claves.
        </footer>
      </div>
    </main>
  );
}
