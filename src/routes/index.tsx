import { createSignal, For, Show } from 'solid-js';
import { useLocale } from '../locale';

const ROUTES = [
  {
    path: '/ssg',
    mode: 'SSG',
    modeZh: 'SSG',
    badgeClass: 'bg-stone-100 text-stone-700 border-stone-200',
    directive: 'nitro({ prerender: { routes: ["/ssg"] } })',
    summary: 'Prerendered statically at build time into edge assets/.',
    summaryZh: '构建期由 Nitro 静态预渲染至边缘 assets/ 目录。',
  },
  {
    path: '/isr',
    mode: 'ISR',
    modeZh: 'ISR',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    directive: 'routeRules: { "/isr": { isr: 10 } }',
    summary: '10-second Nitro ISR cache backed by PCG L2 with Cache-Tag: isr-demo.',
    summaryZh: '基于 PCG L2 的 10 秒 Nitro ISR 缓存，支持 STALE 后台再生并携带 Cache-Tag: isr-demo。',
  },
  {
    path: '/revalidate',
    mode: 'Revalidate',
    modeZh: '按需刷新',
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-200',
    directive: '@alicloud-esa/functions + /__esa_revalidate',
    summary: '60s ISR page testing all SolidStart / Nitro 3 on-demand cache refresh methods.',
    summaryZh: '60 秒 ISR 路由，集中测试 SolidStart / Nitro 3 全部按需刷新方式。',
  },
  {
    path: '/ssr',
    mode: 'SSR',
    modeZh: 'SSR',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    directive: '"use server" + createAsync',
    summary: 'Dynamic SSR on every request with live timestamp, Request ID, and headers.',
    summaryZh: '每次请求动态服务端渲染，展示实时时间戳、Request ID 与请求头。',
  },
  {
    path: '/streaming',
    mode: 'Streaming',
    modeZh: '流式渲染',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    directive: 'Solid <Suspense> + createAsync',
    summary: 'Streams out-of-order async server resources progressively.',
    summaryZh: '通过 Solid Suspense 分阶段流式输出异步服务端资源。',
  },
  {
    path: '/api-demo',
    mode: 'API Routes',
    modeZh: 'API 路由',
    badgeClass: 'bg-zinc-100 text-zinc-800 border-zinc-200',
    directive: 'src/routes/api/*.ts',
    summary: 'Interactive bench for GET /api/time and POST /api/echo with SHA-256 verification.',
    summaryZh: '交互测试 GET /api/time 与 POST /api/echo 及 SHA-256 摘要校验。',
  },
  {
    path: '/actions',
    mode: 'Server Fns',
    modeZh: '服务端函数',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    directive: '"use server" RPC + Cookie',
    summary: 'Server function mutations persisted into an HttpOnly cookie.',
    summaryZh: '通过 "use server" 服务端函数变更数据并持久化至 HttpOnly Cookie。',
  },
];

export default function HomePage() {
  const { t } = useLocale();
  const [probing, setProbing] = createSignal(false);
  const [output, setOutput] = createSignal<string | null>(null);
  const [latency, setLatency] = createSignal<number | null>(null);

  async function runProbe() {
    setProbing(true);
    const start = performance.now();
    try {
      const res = await fetch('/api/time', { cache: 'no-store' });
      const body = await res.json();
      setLatency(Math.round(performance.now() - start));
      setOutput(JSON.stringify({ status: res.status, template: res.headers.get('x-esa-template'), body }, null, 2));
    } catch (err) {
      setOutput(err instanceof Error ? err.message : t('Request failed', '请求失败'));
    } finally {
      setProbing(false);
    }
  }

  return (
    <div class="space-y-10">
      <section class="border-t-2 border-[var(--ink)] pt-6">
        <div class="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--ink-muted)]">
          <span>{t('ALIBABA CLOUD ESA PAGES', '阿里云 ESA Pages')}</span>
          <span aria-hidden="true">/</span>
          <span>{t('ZERO-CONFIG HYBRID REFERENCE', '零配置混合渲染参考模板')}</span>
        </div>
        <h1 class="mt-3 text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
          {t('SolidStart 2 Full-Stack Hybrid Rendering Matrix', 'SolidStart 2 全栈混合渲染能力矩阵')}
        </h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)]">
          {t('Zero-config SolidStart 2 + Nitro 3 reference template packaged directly by ', '由 ')}
          <code class="rounded-xs bg-[var(--surface-subtle)] px-1 py-0.5 text-xs">esa-pcg-cli</code>
          {t('.', ' 零配置直接打包的 SolidStart 2 + Nitro 3 参考模板。')}
        </p>
      </section>

      <section aria-labelledby="matrix-heading">
        <div class="mb-3 flex items-baseline justify-between">
          <h2 id="matrix-heading" class="m-0 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            {t('Route Matrix', '路由能力矩阵')}
          </h2>
          <span class="font-mono text-xs text-[var(--ink-muted)]">
            {t(`${ROUTES.length} routes configured`, `共配置 ${ROUTES.length} 个路由`)}
          </span>
        </div>
        <div class="overflow-hidden rounded-sm border border-[var(--border)] bg-[var(--surface)]">
          <div class="overflow-x-auto">
            <table class="w-full border-collapse text-left text-sm">
              <thead>
                <tr class="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  <th class="px-4 py-3">{t('Route', '路由')}</th>
                  <th class="px-4 py-3">{t('Mode', '渲染模式')}</th>
                  <th class="px-4 py-3">{t('Configuration', '关键配置')}</th>
                  <th class="px-4 py-3">{t('Behavior', '说明')}</th>
                  <th class="px-4 py-3 text-right">{t('Inspect', '查看')}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[var(--border)]">
                <For each={ROUTES}>
                  {(route) => (
                    <tr class="transition-colors hover:bg-[var(--bg)]">
                      <td class="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-[var(--ink)]">
                        {route.path}
                      </td>
                      <td class="whitespace-nowrap px-4 py-3.5">
                        <span class={`inline-block rounded-xs border px-2 py-0.5 font-mono text-[11px] font-medium ${route.badgeClass}`}>
                          {t(route.mode, route.modeZh)}
                        </span>
                      </td>
                      <td class="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-[var(--ink-secondary)]">
                        {route.directive}
                      </td>
                      <td class="px-4 py-3.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {t(route.summary, route.summaryZh)}
                      </td>
                      <td class="whitespace-nowrap px-4 py-3.5 text-right">
                        <a href={route.path} class="font-mono text-xs font-medium text-[var(--accent)] no-underline hover:underline">
                          {t('Open →', '打开 →')}
                        </a>
                      </td>
                    </tr>
                  )}
                </For>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section class="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="m-0 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              {t('Quick Origin API Probe', '回源 API 快速探测')}
            </h2>
            <p class="mt-1 mb-0 text-xs text-[var(--ink-secondary)]">
              {t('Verify live SolidStart API endpoint execution against GET /api/time.', '向 GET /api/time 发起请求，验证 SolidStart 服务端接口执行。')}
            </p>
          </div>
          <div class="flex items-center gap-3">
            <Show when={latency() !== null}>
              <span class="font-mono text-xs text-[var(--ink-muted)]">{latency()} ms</span>
            </Show>
            <button
              type="button"
              disabled={probing()}
              onClick={() => void runProbe()}
              class="cursor-pointer rounded-sm bg-[var(--accent)] px-3 py-1.5 font-mono text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {probing() ? t('Fetching...', '请求中...') : t('Fetch /api/time', '请求 /api/time')}
            </button>
          </div>
        </div>
        <Show when={output()}>
          <pre class="mt-4 mb-0 overflow-x-auto rounded-xs border border-[var(--border)] bg-[var(--bg)] p-3.5 font-mono text-xs text-[var(--ink)]">
            {output()}
          </pre>
        </Show>
      </section>
    </div>
  );
}
