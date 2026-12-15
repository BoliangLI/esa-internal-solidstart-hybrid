import { publicRpc } from '../publicRpc';
import { createAsync, query } from '@solidjs/router';
import { Show, onCleanup, onMount } from 'solid-js';
import { useLocale } from '../locale';
import { mountRefresh, HOOK, SDK } from '../components/refreshDemo';

const getRevalidateSnapshot = query(publicRpc(async () => {
  'use server';
  return {
    generatedAt: new Date().toISOString(),
    generationId: crypto.randomUUID().slice(0, 8),
  };
}), 'revalidate-snapshot');

export default function RevalidatePage() {
  const data = createAsync(() => getRevalidateSnapshot());
  const { t } = useLocale();
  function bind(panel: HTMLElement) {
    onMount(() => {
      const dispose = mountRefresh(panel);
      onCleanup(dispose);
    });
  }
  return <Show when={data()}>{(snap) => (
    <section ref={bind} class="space-y-6" data-isr-generation-id={snap().generationId} data-isr-generated-at={snap().generatedAt}>
      <header class="border-t-2 border-[var(--ink)] pt-5">
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="text-2xl font-semibold tracking-tight">{t('On-demand revalidation', '按需刷新')}</h1>
          <span class="rounded-xs border border-orange-200 bg-orange-50 px-2 py-0.5 font-mono text-xs text-orange-800">ISR · 60s</span>
        </div>
        <p class="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">{t('Refresh this page by URL or tag. The generation ID changes when the page is rebuilt.', '任选一种方式，按 URL 或 Tag 刷新当前页面。页面重新生成后，生成 ID 会自动更新。')}</p>
      </header>
      <dl class="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-[var(--border)] bg-[var(--border)] sm:grid-cols-4">
        <div class="min-w-0 bg-[var(--surface)] p-4">
          <dt class="text-xs text-[var(--ink-muted)]">URL</dt>
          <dd class="mt-1.5 break-all font-mono text-sm font-medium">/revalidate</dd>
        </div>
        <div class="min-w-0 bg-[var(--surface)] p-4">
          <dt class="text-xs text-[var(--ink-muted)]">Tag</dt>
          <dd class="mt-1.5 break-all font-mono text-sm font-medium">revalidate-demo</dd>
        </div>
        <div class="bg-[var(--surface)] p-4">
          <dt class="text-xs text-[var(--ink-muted)]">{t('Generation ID', '生成 ID')}</dt>
          <dd data-current-id="" class="mt-1.5 font-mono text-sm font-semibold text-[var(--accent)]">{snap().generationId}</dd>
        </div>
        <div class="bg-[var(--surface)] p-4">
          <dt class="text-xs text-[var(--ink-muted)]">Age</dt>
          <dd data-age="" class="mt-1.5 font-mono text-sm font-semibold">—</dd>
        </div>
      </dl>
      <div class="grid items-start gap-4 md:grid-cols-2">
        <article data-method="sdk" class="flex min-w-0 flex-col rounded-sm border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 class="self-start rounded-xs border border-emerald-200 bg-emerald-50 px-2 py-1 font-mono text-xs font-medium text-emerald-800">1 · @alicloud-esa/functions</h2>
          <div class="mt-4 min-h-[4.5rem]">
            <p class="text-sm leading-relaxed text-[var(--ink-secondary)]">{t('Call the ESA SDK from server code to refresh this page.', '在服务端调用 ESA SDK，刷新当前页面的缓存。')}</p>
          </div>
          <div class="mt-4 grid gap-2.5">
            <button type="button" value="path" class="cursor-pointer rounded-sm border border-emerald-700 bg-emerald-700 px-3 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50">{t('Refresh by URL', '按 URL 刷新')}</button>
            <button type="button" value="tag" class="cursor-pointer rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-900 hover:bg-emerald-100 disabled:opacity-50">{t('Refresh by Tag', '按 Tag 刷新')}</button>
          </div>
          <p class="mt-3 text-sm text-[var(--ink-secondary)] empty:hidden" role="status" aria-live="polite"></p>
          <details class="mt-4 border-t border-[var(--border)] pt-3 text-xs text-[var(--ink-secondary)]">
            <summary class="cursor-pointer">{t('Server code', '查看服务端代码')}</summary>
            <pre class="mt-3 whitespace-pre-wrap [overflow-wrap:anywhere] rounded-sm bg-[var(--bg)] p-2.5 font-mono leading-relaxed text-[var(--ink)]">{SDK}</pre>
          </details>
        </article>
        <article data-method="webhook" class="flex min-w-0 flex-col rounded-sm border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 class="self-start rounded-xs border border-violet-200 bg-violet-50 px-2 py-1 font-mono text-xs font-medium text-violet-800">2 · Webhook</h2>
          <div class="mt-4 min-h-[4.5rem]">
            <label class="block text-xs text-[var(--ink-secondary)]">x-revalidate-token
              <input type="password" autocomplete="off" placeholder="ESA_REVALIDATE_TOKEN" class="mt-1.5 block w-full min-w-0 rounded-sm border border-[var(--border)] bg-white px-2.5 py-2 font-mono text-xs text-[var(--ink)] focus:border-violet-600" />
            </label>
          </div>
          <div class="mt-4 grid gap-2.5">
            <button type="button" value="path" class="cursor-pointer rounded-sm border border-violet-700 bg-violet-700 px-3 py-2.5 text-sm font-medium text-white hover:bg-violet-800 disabled:opacity-50">{t('Refresh by URL', '按 URL 刷新')}</button>
            <button type="button" value="tag" class="cursor-pointer rounded-sm border border-violet-200 bg-violet-50 px-3 py-2.5 text-sm font-medium text-violet-900 hover:bg-violet-100 disabled:opacity-50">{t('Refresh by Tag', '按 Tag 刷新')}</button>
          </div>
          <p class="mt-3 text-sm text-[var(--ink-secondary)] empty:hidden" role="status" aria-live="polite"></p>
          <details class="mt-4 border-t border-[var(--border)] pt-3 text-xs text-[var(--ink-secondary)]">
            <summary class="cursor-pointer">{t('Request example', '查看请求示例')}</summary>
            <pre class="mt-3 whitespace-pre-wrap [overflow-wrap:anywhere] rounded-sm bg-[var(--bg)] p-2.5 font-mono leading-relaxed text-[var(--ink)]">{HOOK}</pre>
          </details>
        </article>
      </div>
    </section>
  )}</Show>;
}
