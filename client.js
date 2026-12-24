/**
 * Browser half of dsh-plugin-starter.
 *
 * Registers a localized "draft character count" entry in the composer dock.
 * The factory is lazy: DSH calls it when the plugin is loaded, and `apply`
 * runs once for the lifetime of the page. Everything registered through `ctx`
 * is removed automatically when the plugin is disabled or reloaded.
 *
 * The whole file is wrapped in a function on purpose: DSH concatenates client
 * modules into classic scripts, so a top-level `const` would become a global
 * binding and would make a later hot reload of this module fail.
 */
(() => {
  // Must equal the package name in package.json. Deriving the other
  // identifiers from it keeps a renamed fork from colliding with this starter
  // in one profile: the locale namespace, slot entry id, and effect label all
  // follow it.
  const PACKAGE = 'dsh-plugin-starter';

  window.__ModuleLoader__.load({
    id: PACKAGE,
    factory(require) {
      const React = require('react');
      const h = React.createElement;
      const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

      // Visible UI copy, registered through the Client locale service. The
      // namespace is the package name, so two installed forks do not fight
      // over one dictionary namespace. English and Chinese are the baseline
      // locales; other languages fall back through their chain to English.
      const NS = PACKAGE;
      const dictionaries = {
        en: {
          'dock.one': 'Draft: {count} character',
          'dock.other': 'Draft: {count} characters',
        },
        zh: {
          'dock.one': '草稿：{count} 个字符',
          'dock.other': '草稿：{count} 个字符',
        },
      };

      // Mirrors the built-in composer statistics pills: a shrinkable anchor
      // around a pill whose label can truncate instead of overflowing the
      // dock. Theme tokens keep the entry readable in light and dark mode.
      const anchorStyle = {
        display: 'inline-flex',
        minWidth: 0,
        fontFamily: 'inherit',
        fontSize: 'calc(var(--dsh-content-font-size-secondary, 13px) - 1px)',
        lineHeight: 'calc(20px + var(--dsh-content-font-delta-secondary, 0px))',
      };
      const pillStyle = {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        boxSizing: 'border-box',
        maxWidth: '100%',
        padding: '1px 8px',
        color: 'var(--dsw-alias-label-tertiary)',
        font: 'inherit',
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 'inherit',
        whiteSpace: 'nowrap',
      };
      const labelStyle = {
        minWidth: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      };

      /**
       * Count user-perceived characters (grapheme clusters), so a combined
       * emoji, flag, or emoji with a skin-tone modifier counts as one
       * character. Every character in the draft counts, including spaces and
       * line breaks.
       */
      const countGraphemes = (text) => Array.from(segmenter.segment(text)).length;

      /**
       * Slot props include the session's `useInput` store hook and `t`, the
       * translator bound to this entry's `locale` namespace.
       */
      function DraftCounter({ useInput, t }) {
        const draft = useInput((state) => state.draft);
        const count = countGraphemes(draft);
        if (count === 0) return null;
        const message = t(count === 1 ? 'dock.one' : 'dock.other', { count });
        return h(
          'span',
          { style: anchorStyle },
          h(
            'span',
            { style: pillStyle, title: message },
            h('span', { style: labelStyle }, message),
          ),
        );
      }

      return {
        inject: ['slots', 'locale'],
        apply(ctx) {
          ctx.effect(
            () => ctx.locale.register(NS, dictionaries),
            `${PACKAGE}: locale dictionaries`,
          );
          ctx.slots.inject('conversation.composer.dock', () =>
            ctx.slots.register({
              name: 'conversation.composer.dock',
              id: `${PACKAGE}.draft-counter`,
              order: 2,
              locale: NS,
            }, DraftCounter),
          );
        },
      };
    },
  });
})();
