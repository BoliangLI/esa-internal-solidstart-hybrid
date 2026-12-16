import { createAsync, query } from '@solidjs/router';
import { Show } from 'solid-js';
import { publicRpc } from '../publicRpc';

const snapshot = query(publicRpc(async () => {
  'use server';
  return { generationId: crypto.randomUUID().slice(0, 8) };
}), 'revalidate-control');

export default function ScopePage() {
  const data = createAsync(() => snapshot());
  return (
    <Show when={data()} keyed>
      {row => (
        <section class="space-y-4 border-t-2 pt-5" data-isr-generation-id={row.generationId}>
          <a class="underline" href="/revalidate">← Revalidate</a>
          <h1 class="text-xl font-semibold">Cache-Tag · revalidate-control</h1>
          <p>Generation ID · <code>{row.generationId}</code></p>
        </section>
      )}
    </Show>
  );
}
