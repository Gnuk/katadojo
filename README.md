# Kata Dojo

This is a basic command to generate dojo from template.

## Prerequisites

* [Node](https://nodejs.org/) LTS

## Install

```shell
npm i -g katadojo
```

## Usage

To know how to use, please launch:

```shell
katadojo help
```

Generate a kata from katadojo's own templates:

```shell
katadojo generate ts my-kata
```

Templates come from providers. `builtin`, katadojo's own templates, is the default one. Pick another provider with `--provider` (or `-p`):

```shell
katadojo providers
katadojo slugs --provider swkberlin
katadojo generate --provider swkberlin java-junit5 my-kata
```

| Provider      | Source                                                                         | Slugs                                                                |
|---------------|--------------------------------------------------------------------------------|----------------------------------------------------------------------|
| `builtin`     | katadojo's own templates                                                       | `ts`, `ts-vitest`, `py`, `php`, `java`…                              |
| `rradczewski` | [rradczewski/kata-bootstraps](https://github.com/rradczewski/kata-bootstraps) | one per language: `rust`, `gleam`, `scala3`…                         |
| `swkberlin`   | [swkBerlin/kata-bootstraps](https://github.com/swkBerlin/kata-bootstraps)     | `language-framework`: `java-junit5`, `java-jqwik`, `python-pytest`… |

`rradczewski` and `swkberlin` read their templates from their repositories, so a template added there is available without a new katadojo release. The list is cached for a day in `$XDG_CACHE_HOME/katadojo/providers` (`~/.cache/katadojo/providers` by default) and the cached list is used when the repository cannot be reached.

`swkberlin` lists its templates with the GitHub API, which allows only 60 anonymous requests per hour per IP address: on a shared network (company, conference or dojo Wi-Fi) this limit can be reached quickly. Set `GITHUB_TOKEN` (or `GIGET_AUTH`, also used by giget to download templates) to a GitHub token to raise it; the token needs no scope.

Templates are downloaded without their git history and cached, so a template already generated once can be generated again offline.

## Shell completion

In bash and zsh, <kbd>Tab</kbd> can suggest subcommands, providers and slugs:

```shell
katadojo generate -p sw<Tab>               # katadojo generate -p swkberlin
katadojo generate -p swkberlin java-<Tab>  # java-junit5, java-jqwik…
```

Enable it by adding the matching line to your shell configuration:

```shell
# ~/.bashrc
eval "$(katadojo completion bash)"

# ~/.zshrc, after compinit
eval "$(katadojo completion zsh)"
```

## Development

Run tests with:

```shell
npm test
```

Build with:

```shell
npm run build
```

Install locally with:

```shell
npm install --global
```
