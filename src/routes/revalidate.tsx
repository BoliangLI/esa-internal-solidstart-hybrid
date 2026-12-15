import { publicRpc } from '../publicRpc';
import { createAsync, query } from '@solidjs/router';
import { revalidateByPath, revalidateByTag } from '@alicloud-esa/functions';
import { createSignal, Show } from 'solid-js';
import { ElapsedClock } from '../components/ElapsedClock';
import { IsrHeadersInspector } from '../components/IsrHeadersInspector';
import { useLocale } from '../locale';

const DEMO_TAG = 'revalidate-demo';
const DEMO_PATH = '/revalidate';

const getRevalidateSnapshot = query(publicRpc(async () => {
  'use server';
  return {
    generatedAt: new Date().toISOString(),
    generationId: crypto.randomUUID().slice(0, 8),
  };
}), 'revalidate-snapshot');

async function revalidateViaUseServer(mode: 'tag' | 'path') {
  'use server';
  const result =
    mode === 'path' ? await revalidateByPath(DEMO_PATH) : await revalidateByTag(DEMO_TAG);
  return {
    ok: true,
    method: '"use server" + @alicloud-esa/functions',
    mode,
    target: mode === 'path' ? DEMO_PATH : DEMO_TAG,
    result,
    timestamp: new Date().toISOString(),
  };
}

interface ActionRecord {
  id: number;
  label: string;
  endpoint: string;
  status: number;
  ok: boolean;
  latencyMs: number;
  at: string;
  payload: unknown;
}

export default function RevalidatePage() {
  const { t } = useLocale();
  const data = createAsync(() => getRevalidateSnapshot());
  const [token, setToken] = createSignal('local-purge-token');
  const [autoProbe, setAutoProbe] = createSignal(true);
  const [busyKey, setBusyKey] = createSignal<string | null>(null);
  const [logs, setLogs] = createSignal<ActionRecord[]>([]);
  const latest = () => logs()[0] ?? null;

  function pushLog(entry: Omit<ActionRecord, 'id' | 'at'>) {
    setLogs((prev) => [
      { ...entry, id: (prev[0]?.id ?? 0) + 1, at: new Date().toISOString() },
      ...prev,
    ].slice(0, 12));
  }

  async function triggerHttp(
    key: string,
    label: string,
    endpoint: string,
    body: Record<string, unknown>,
    extraHeaders: Record<string, string> = {}
  ) {
    setBusyKey(key);
    const start = performance.now();
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json', ...extraHeaders },
        body: JSON.stringify(body),
      });
      const text = await res.text();
      let payload: unknown = text;
      try {
        payload = JSON.parse(text);
      } catch {}
      pushLog({ label, endpoint, status: res.status, ok: res.ok, latencyMs: Math.round(performance.now() - start), payload });
      if (res.ok && autoProbe()) window.dispatchEvent(new Event('esa-isr-probe'));
    } catch (err) {
      pushLog({ label, endpoint, status: 0, ok: false, latencyMs: Math.round(performance.now() - start), payload: { error: String(err) } });
    } finally {
      setBusyKey(null);
    }
  }

  async function triggerRpc(key: string, mode: 'tag' | 'path') {
    setBusyKey(key);
    const label = `"use server" · ${mode === 'tag' ? `revalidateByTag('${DEMO_TAG}')` : `revalidateByPath('${DEMO_PATH}')`}`;
    const start = performance.now();
    try {
      const payload = await publicRpc(revalidateViaUseServer)(mode);
      pushLog({ label, endpoint: 'ServerFn RPC', status: 200, ok: true, latencyMs: Math.round(performance.now() - start), payload });
      if (autoProbe()) window.dispatchEvent(new Event('esa-isr-probe'));
    } catch (err) {
      pushLog({ label, endpoint: 'ServerFn RPC', status: 500, ok: false, latencyMs: Math.round(performance.now() - start), payload: { error: String(err) } });
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <Show when={data()}>
      {(snap) => (
        <div class="space-y-8">
          <header class="border-t-2 border-[var(--ink)] pt-5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="rounded-xs border border-orange-200 bg-orange-50 px-2 py-0.5 font-mono text-[11px] font-medium text-orange-800">
                ISR · 60s TTL · On-Demand Revalidate
              </span>
              <span class="font-mono text-xs text-[var(--ink-muted)]">
                routeRules: &#123; &apos;/revalidate/**&apos;: &#123; isr: 60 &#125; &#125; · tag: revalidate-demo
              </span>
            </div>
            <h1 class="mt-3 text-2xl font-semibold tracking-tight text-[var(--ink)]">
              {t('On-Demand Cache Revalidation (SolidStart 2 / Nitro 3)', '按需缓存刷新测试 (SolidStart 2 / Nitro 3)')}
            </h1>
            <p class="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--ink-secondary)]">
              {t('60-second Nitro 3 ISR page with ', '60 秒 Nitro 3 ISR 页面，携带 ')}
              <code class="font-mono text-xs">Cache-Tag: revalidate-demo</code>
              {t('. Test all supported SolidStart refresh paths: ', '。可测试全部 SolidStart 刷新方式：')}
              <code class="font-mono text-xs">@alicloud-esa/functions</code>
              {t(' (API route & ', '（API 路由与 ')}
              <code class="font-mono text-xs">&quot;use server&quot;</code>
              {t(' RPC) and ', ' RPC）以及 ')}
              <code class="font-mono text-xs">POST /__esa_revalidate</code>
              {t('.', '。')}
            </p>
          </header>

          <section
            class="grid gap-4 sm:grid-cols-3"
            data-isr-generated-at={snap().generatedAt}
            data-isr-generation-id={snap().generationId}
          >
            <div class="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
              <div class="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">{t('Cached Snapshot (UTC)', '缓存快照时间 (UTC)')}</div>
              <div class="mt-1.5 font-mono text-sm font-semibold text-[var(--ink)]">{snap().generatedAt}</div>
            </div>
            <div class="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
              <div class="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">{t('Generation ID', '生成批次 ID')}</div>
              <div class="mt-1.5 font-mono text-sm font-semibold text-[var(--accent)]">{snap().generationId}</div>
            </div>
            <div class="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
              <div class="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">{t('Cache Policy', '缓存策略')}</div>
              <div class="mt-1.5 font-mono text-xs font-semibold text-[var(--ink)]">60s TTL · tag: revalidate-demo</div>
            </div>
          </section>

          <ElapsedClock generatedAt={snap().generatedAt} ttlSeconds={60} />

          <section class="rounded-sm border border-[var(--border)] bg-[var(--surface)]">
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-3.5">
              <h2 class="m-0 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                {t('On-Demand Revalidation Workbench (SolidStart 2 / Nitro 3)', '按需刷新控制台（SolidStart 2 / Nitro 3）')}
              </h2>
              <div class="flex items-center gap-2.5">
                <label class="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-[var(--ink-secondary)]">
                  <input type="checkbox" checked={autoProbe()} onChange={(e) => setAutoProbe(e.currentTarget.checked)} class="accent-[var(--accent)]" />
                  {t('Auto-probe', '刷新后自动探测')}
                </label>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  class="cursor-pointer rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)]"
                >
                  {t('Reload Page', '刷新当前页面')}
                </button>
              </div>
            </div>

            <div class="grid gap-4 p-5 lg:grid-cols-3">
              <div class="flex flex-col justify-between rounded-sm border border-[var(--border)] bg-[var(--bg)] p-4">
                <div>
                  <span class="rounded-xs border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-800">
                    1 · @alicloud-esa/functions (API)
                  </span>
                  <p class="mt-2.5 text-xs text-[var(--ink-secondary)]">
                    Calls <code class="font-mono">revalidateByTag</code> / <code class="font-mono">revalidateByPath</code> in <code class="font-mono">POST /api/revalidate/functions</code>.
                  </p>
                </div>
                <div class="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={busyKey() !== null}
                    onClick={() => void triggerHttp('fn-tag', "@alicloud-esa/functions · revalidateByTag('revalidate-demo')", '/api/revalidate/functions', { mode: 'tag', tag: DEMO_TAG })}
                    class="w-full cursor-pointer rounded-sm bg-emerald-700 px-3 py-2 text-left font-mono text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
                  >
                    {busyKey() === 'fn-tag' ? '...' : `revalidateByTag('${DEMO_TAG}')`}
                  </button>
                  <button
                    type="button"
                    disabled={busyKey() !== null}
                    onClick={() => void triggerHttp('fn-path', "@alicloud-esa/functions · revalidateByPath('/revalidate')", '/api/revalidate/functions', { mode: 'path', path: DEMO_PATH })}
                    class="w-full cursor-pointer rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-2 text-left font-mono text-xs font-medium text-emerald-900 hover:border-emerald-400 disabled:opacity-50"
                  >
                    {busyKey() === 'fn-path' ? '...' : `revalidateByPath('${DEMO_PATH}')`}
                  </button>
                </div>
              </div>

              <div class="flex flex-col justify-between rounded-sm border border-[var(--border)] bg-[var(--bg)] p-4">
                <div>
                  <span class="rounded-xs border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-medium text-indigo-800">
                    2 · &quot;use server&quot; + functions
                  </span>
                  <p class="mt-2.5 text-xs text-[var(--ink-secondary)]">
                    Calls <code class="font-mono">@alicloud-esa/functions</code> inside a SolidStart <code class="font-mono">&quot;use server&quot;</code> RPC function.
                  </p>
                </div>
                <div class="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={busyKey() !== null}
                    onClick={() => void triggerRpc('rpc-tag', 'tag')}
                    class="w-full cursor-pointer rounded-sm bg-indigo-700 px-3 py-2 text-left font-mono text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
                  >
                    {busyKey() === 'rpc-tag' ? '...' : `RPC · revalidateByTag('${DEMO_TAG}')`}
                  </button>
                  <button
                    type="button"
                    disabled={busyKey() !== null}
                    onClick={() => void triggerRpc('rpc-path', 'path')}
                    class="w-full cursor-pointer rounded-sm border border-indigo-200 bg-indigo-50 px-3 py-2 text-left font-mono text-xs font-medium text-indigo-900 hover:border-indigo-400 disabled:opacity-50"
                  >
                    {busyKey() === 'rpc-path' ? '...' : `RPC · revalidateByPath('${DEMO_PATH}')`}
                  </button>
                </div>
              </div>

              <div class="flex flex-col justify-between rounded-sm border border-[var(--border)] bg-[var(--bg)] p-4">
                <div>
                  <span class="rounded-xs border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[11px] font-medium text-amber-800">
                    3 · POST /__esa_revalidate
                  </span>
                  <label class="mt-3 block">
                    <span class="block font-mono text-[11px] text-[var(--ink-muted)]">x-revalidate-token</span>
                    <input
                      type="text"
                      value={token()}
                      onInput={(e) => setToken(e.currentTarget.value)}
                      class="mt-1 w-full rounded-sm border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-xs"
                    />
                  </label>
                </div>
                <div class="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={busyKey() !== null}
                    onClick={() => void triggerHttp('ep-tag', "POST /__esa_revalidate · { tags: ['revalidate-demo'] }", '/__esa_revalidate', { tags: [DEMO_TAG] }, { 'x-revalidate-token': token() })}
                    class="w-full cursor-pointer rounded-sm bg-[var(--ink)] px-3 py-2 text-left font-mono text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
                  >
                    {busyKey() === 'ep-tag' ? '...' : `POST /__esa_revalidate { tags }`}
                  </button>
                  <button
                    type="button"
                    disabled={busyKey() !== null}
                    onClick={() => void triggerHttp('ep-path', "POST /__esa_revalidate · { paths: ['/revalidate'] }", '/__esa_revalidate', { paths: [DEMO_PATH] }, { 'x-revalidate-token': token() })}
                    class="w-full cursor-pointer rounded-sm border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left font-mono text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)] disabled:opacity-50"
                  >
                    {busyKey() === 'ep-path' ? '...' : `POST /__esa_revalidate { paths }`}
                  </button>
                </div>
              </div>
            </div>

            <Show when={latest()}>
              {(rec) => (
                <div class="border-t border-[var(--border)] px-5 py-4">
                  <div class="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                    <div class="flex items-center gap-2">
                      <span class={`rounded-xs border px-1.5 py-0.5 text-[11px] font-semibold ${rec().ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
                        HTTP {rec().status || 'ERR'}
                      </span>
                      <strong>{rec().label}</strong>
                      <span class="text-[var(--ink-muted)]">({rec().latencyMs} ms)</span>
                    </div>
                    <button type="button" onClick={() => setLogs([])} class="cursor-pointer text-[11px] text-[var(--ink-muted)]">
                      Clear
                    </button>
                  </div>
                  <pre class="mt-2.5 mb-0 overflow-x-auto rounded-sm border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-[11px]">
                    {JSON.stringify(rec().payload, null, 2)}
                  </pre>
                </div>
              )}
            </Show>
          </section>

          <IsrHeadersInspector targetPath="/revalidate" />
        </div>
      )}
    </Show>
  );
}
