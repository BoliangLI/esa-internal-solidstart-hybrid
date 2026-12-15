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
    <section ref={bind} class="mx-auto max-w-2xl space-y-6" data-isr-generation-id={snap().generationId} data-isr-generated-at={snap().generatedAt}>
      <header class="space-y-2">
        <div class="font-mono text-xs text-[var(--ink-muted)]">ISR · 60s</div>
        <h1 class="text-2xl font-semibold">{t('Refresh this page', '按需刷新当前页')}</h1>
        <p class="text-sm">{t('Choose either button. Watch the generation ID change when the page is rebuilt.', '任选一个按钮。页面重新生成后，下方的生成 ID 会自动更新。')}</p>
      </header>
      <div class="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <div class="text-sm text-[var(--ink-muted)]">{t('Generation ID', '生成 ID')}</div>
        <div class="font-mono text-3xl font-semibold text-[var(--accent)]" data-current-id="">{snap().generationId}</div>
        <time class="block font-mono text-xs">{snap().generatedAt}</time>
        <div class="flex flex-wrap gap-x-6 gap-y-2 border-t border-[var(--border)] pt-4 text-sm">
          <span>URL <code>/revalidate</code></span>
          <span>Tag <code>revalidate-demo</code></span>
        </div>
      </div>
      <label class="block text-sm font-medium">{t('Method', '调用方式')}
        <select class="mt-2 block w-full rounded-md border border-[var(--border)] bg-[var(--surface)] p-3 font-mono">
          <option value="sdk">@alicloud-esa/functions</option>
          <option value="webhook">Webhook</option>
        </select>
      </label>
      <div data-webhook="" hidden>
        <label class="block text-sm">Webhook Token
          <input type="password" autocomplete="off" placeholder="ESA_REVALIDATE_TOKEN" class="mt-2 block w-full rounded-md border border-[var(--border)] bg-[var(--surface)] p-3" />
        </label>
        <details class="mt-3 text-sm">
          <summary class="cursor-pointer">{t('Webhook request examples', 'Webhook 请求示例')}</summary>
          <pre class="mt-2 overflow-x-auto rounded-md bg-slate-100 p-3 text-xs text-slate-900">{HOOK}</pre>
        </details>
      </div>
      <details data-sdk="" class="text-sm">
        <summary class="cursor-pointer">{t('Server code', '查看服务端代码')}</summary>
        <pre class="mt-2 overflow-x-auto rounded-md bg-slate-100 p-3 text-xs text-slate-900">{SDK}</pre>
      </details>
      <div class="grid gap-3 sm:grid-cols-2">
        <button type="button" value="path" class="cursor-pointer rounded-md bg-blue-700 px-4 py-3 font-medium text-white hover:bg-blue-800 disabled:opacity-50">{t('Refresh by URL', '按 URL 刷新')}</button>
        <button type="button" value="tag" class="cursor-pointer rounded-md bg-emerald-700 px-4 py-3 font-medium text-white hover:bg-emerald-800 disabled:opacity-50">{t('Refresh by Tag', '按 Tag 刷新')}</button>
      </div>
      <p class="min-h-6 text-sm font-medium" role="status" aria-live="polite"></p>
    </section>
  )}</Show>;
}
