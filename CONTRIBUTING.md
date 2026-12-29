# Contributing to Rometerra

For a bug report, include your browser, device, the steps to reproduce the problem and what you expected. A screenshot or the name of the active quest can help. Remove personal information and private save data first.

For a larger feature, start with an issue so maintainers can discuss the design with you.

1. Fork the repository, clone your fork and create a branch from `main` with `git switch -c fix/short-description`.
2. Follow the [local setup](README.md#play-locally). Use the [code map](docs/CODE-MAP.md) to find the source files. Edit the numbered parts in `main/`, `view/` and `art/`. The root scripts are assembled automatically. Regenerate models through their tools.
3. Keep the change focused. Add a regression test for a bug when possible. Run `npm test` and try the affected part of the game. Check touch and desktop controls for interface changes.
4. Push your branch to your fork and open a pull request against `CameronFleet/rometerra:main`. Describe the player impact, list checks you ran and note anything left untested. Include before and after screenshots for visible changes.

Only contribute material you have permission to share under the project’s [MIT license](LICENSE). Include attribution and licensing information for any third-party material.
