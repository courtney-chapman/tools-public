# Install and use these plugins

Choose a plugin in the [solutions catalog](https://courtney-chapman.github.io/tools-public/#format-ai-plugin), then follow the steps for your platform. In Codex and Claude Code, adding the marketplace makes its plugins available; install each plugin you want to use.

## ChatGPT (web)

1. Choose a plugin in the [solutions catalog](https://courtney-chapman.github.io/tools-public/#format-ai-plugin) and use its **Download** link to get that plugin's current release.
2. In ChatGPT, open **Plugins → Add**, drag in the ZIP (or select it), and click **Install**. The plugin appears under **Personal plugins**.
3. Start a chat. Describe your task or mention the plugin with `@`.

### Update a personal plugin

1. Use that plugin's **Download** link in the [solutions catalog](https://courtney-chapman.github.io/tools-public/#format-ai-plugin) to get its newer release.
2. In ChatGPT web, open **Plugins → Personal plugins** and select the installed plugin. Choose **Upload new version**, select the newer ZIP, and complete the prompts. Check the plugin's details afterward to confirm the update.

Personal ZIP-uploaded plugins may not appear in the ChatGPT mobile plugin list yet. Use ChatGPT web to manage them.

In a managed workspace, upload options can depend on your permissions. If personal ZIP upload is unavailable, ask your administrator about **Admin console → Plugins → Add → Upload plugin**. [ChatGPT upload guidance](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt)

## Codex (desktop or CLI)

1. In a terminal, add this repository as a marketplace:

   ```bash
   codex plugin marketplace add courtney-chapman/tools-public
   ```

2. Browse the plugins with `codex plugin list --marketplace tools-public`, or open **Plugins** in Codex (`/plugins` in the CLI).
3. Install the one you want. For example:

   ```bash
   codex plugin add procurement-market-research@tools-public
   ```

4. Start a new chat and describe the task. [Codex marketplace guidance](https://developers.openai.com/plugins/build/plugins)

## Claude Code

1. In Claude Code, add this repository as a marketplace:

   ```text
   /plugin marketplace add courtney-chapman/tools-public
   ```

2. Install a plugin from the catalog. For example:

   ```text
   /plugin install procurement-market-research@tools-public
   ```

3. Start a new session and describe the task. [Claude Code marketplace guidance](https://code.claude.com/docs/en/plugin-marketplaces)
