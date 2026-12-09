import { createSignal, onCleanup, onMount, Show } from 'solid-js';
import { useLocale } from '../locale';

export function ElapsedClock(props: { generatedAt: string; ttlSeconds?: number }) {
  const { t } = useLocale();
  const [now, setNow] = createSignal<number | null>(null);

  onMount(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    onCleanup(() => window.clearInterval(id));
  });

  const elapsed = () => {
    const n = now();
    const g = Date.parse(props.generatedAt);
    if (n === null || Number.isNaN(g)) return null;
    return Math.max(0, Math.floor((n - g) / 1000));
  };

  const pct = () => {
    const e = elapsed();
    if (e === null || !props.ttlSeconds) return 0;
    return Math.min(100, Math.round((e / props.ttlSeconds) * 100));
  };

  return (
    <section class="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-5">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <span class="text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
          {t('Browser Clock vs. Server Snapshot', '浏览器时钟与服务端快照对比')}
        </span>
        <span class="font-mono text-xs text-[var(--ink-secondary)]">
          {now() !== null ? new Date(now()!).toISOString() : t('Synchronizing...', '同步中...')}
        </span>
      </div>
      <div class="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-2">
        <div>
          <div class="text-xs text-[var(--ink-muted)]">{t('Snapshot Age', '快照已生成')}</div>
          <div class="mt-0.5 font-mono text-xl font-semibold text-[var(--ink)]">
            {elapsed() !== null ? `${elapsed()}s` : '--'}
          </div>
        </div>
        <Show when={props.ttlSeconds !== undefined}>
          <div>
            <div class="text-xs text-[var(--ink-muted)]">{t('Cache Window', '缓存窗口')}</div>
            <div class="mt-0.5 font-mono text-sm font-medium text-[var(--ink)]">
              {elapsed() === null
                ? t(`${props.ttlSeconds}s window`, `${props.ttlSeconds} 秒窗口`)
                : elapsed()! >= props.ttlSeconds!
                  ? t(
                      `Expired (${elapsed()}s / ${props.ttlSeconds}s) — reload to regenerate`,
                      `已过期（${elapsed()}s / ${props.ttlSeconds}s）— 刷新触发后台再生`
                    )
                  : t(
                      `Fresh (${elapsed()}s / ${props.ttlSeconds}s)`,
                      `有效期内（${elapsed()}s / ${props.ttlSeconds}s）`
                    )}
            </div>
          </div>
        </Show>
      </div>
      <Show when={props.ttlSeconds !== undefined}>
        <div class="mt-4 h-1.5 w-full overflow-hidden rounded-xs bg-[var(--surface-subtle)]">
          <div
            class={`h-full transition-all duration-500 ${
              elapsed() !== null && elapsed()! >= props.ttlSeconds!
                ? 'bg-amber-600'
                : 'bg-[var(--accent)]'
            }`}
            style={{ width: `${pct()}%` }}
          />
        </div>
      </Show>
    </section>
  );
}
