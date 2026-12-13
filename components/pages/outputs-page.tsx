'use client';
import { outputs } from '@/content/outputs';
import { useSite } from '@/components/site-context';
import { localize } from '@/lib/content';

export function OutputsPage() {
  const { language } = useSite();
  const zh = language === 'zh';
  return (
    <main className="archive archive-detail records">
      <header className="archive-head">
        <h1>{zh ? '论文与奖项' : 'Papers and awards'}</h1>
      </header>
      <div className="archive-copy">
        {(['publication', 'award'] as const).map((kind) => (
          <section key={kind}>
            <h2>
              {kind === 'publication'
                ? zh
                  ? '合著论文'
                  : 'Coauthored papers'
                : zh
                  ? '竞赛与荣誉'
                  : 'Competitions'}
            </h2>
            <div>
              {outputs
                .filter((output) => output.type === kind)
                .map((output) => (
                  <article key={output.id}>
                    <span>
                      {output.year} · {localize(output.status, language)}
                    </span>
                    <h3>{localize(output.title, language)}</h3>
                    <p>{localize(output.summary, language)}</p>
                  </article>
                ))}
            </div>
          </section>
        ))}
      </div>
      <div className="archive-next">
        <a href="/#about">{zh ? '关于我' : 'About me'}</a>
        <a href="/resume/">{zh ? '查看简历' : 'Résumé'}</a>
      </div>
    </main>
  );
}
