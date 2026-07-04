# Bundle Creator Memory

## Bundle Structure

A valid claude-bundle must have:
- `bundle.json` - Manifest with name, description
- `README.md` - User documentation
- `plugin/` - Skills and commands
- `mcp.json` - MCP server config (can be empty)

## Best Practices

1. Use kebab-case for bundle names (my-bundle, not myBundle)
2. Keep descriptions under 100 characters
3. Include example commands in README
4. Validate before publishing
5. Use git tags for versions

## Common Issues

- Invalid JSON in bundle.json
- Missing required fields (name, description)
- Name contains spaces or special characters
