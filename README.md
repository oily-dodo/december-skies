# december-skies

A Claude Code mod that puts a snowy, moonlit village behind your conversation in
the desktop app: mountains, lit cottages, a stone bridge and a log cabin framed
by bare trees. The layers sway at different depths while snow falls between them.
It is a night scene, so the app stays dark in both light and dark mode.

## Install

Needs Claude Code with the `claude` command on your PATH. If you have only the
desktop app, install the command-line tool once; the desktop app does not add
it by itself.

In a Claude Code session, desktop app or terminal:

```
/plugin install december-skies --marketplace oily-dodo/claude-mods
```

Or from a shell:

```bash
claude plugin install december-skies --marketplace oily-dodo/claude-mods
```

Start a new session afterwards to see it.

## A scene for each model

| Model | Sky and moon | Snow |
| --- | --- | --- |
| Haiku | Soft grey-blue, pale moon | Light |
| Sonnet | Night blue, golden moon | Steady |
| Opus | Deep blue with more stars | Heavier |
| Fable | Violet, brighter windows | Heaviest large flakes |

A model the mod does not know gets the Sonnet scene.

## What it touches

It is a theme only. It sets colors and draws, and it reads no files, runs no
commands, makes no network requests and sends no prompts. It asks the session
which model it is running, to choose the scene.

## Tuning

The colors and behavior are in `hooks/register.tsx`, and the drawing is in
`hooks/scene.ts`:

- **Readability:** `glass` in `LOOK`, the message backing in `STYLE` and the
  middle shade in `VEIL`.
- **Which model gets which scene:** `variantFor`.
- **Speeds:** the `animation-duration` values and `drift` rule in `scene.ts`.

## License

[MIT](LICENSE)
