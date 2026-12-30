# `@trungtien-org/ui-cli`

Unified CLI and single stdio MCP server for all 7 `trungtien-org` React 19 + Tailwind CSS v4 UI libraries (**843 shadcn registry items · 35 themes × Light/Dark · 20 cross-world comparisons · 62 modular AI skills**).

## Quick Usage

```bash
# List all 7 libraries
trungtien-ui libs

# Search across all 843 components
trungtien-ui search kanban

# Browse 35 themes or 62 AI skills
trungtien-ui themes --lib prism-ui
trungtien-ui skill list --lib gov-ui

# Install any component via canonical shadcn HTTPS registry URL
trungtien-ui add prism-ui/optical-card

# Start single stdio MCP server (8 tools + 3 resources)
trungtien-ui mcp
```

## MCP Configuration

```json
{
  "mcpServers": {
    "trungtien-ui": {
      "command": "npx",
      "args": ["-y", "@trungtien-org/ui-cli", "mcp"]
    }
  }
}
```

## License

MIT © `trungtien-org`
