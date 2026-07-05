# bundle-creator Usage Guide

## Installation

```bash
claude-bundle add https://github.com/user/bundle-creator
```

## Commands

### /bundle-init

Scaffold a new bundle:

```
/bundle-init my-bundle "Description of my bundle"
```

Creates a complete bundle structure ready to customize.

### /bundle-validate

Check if a bundle is valid:

```
/bundle-validate ./my-bundle
```

Validates:
- bundle.json syntax and required fields
- Name format (kebab-case, no spaces)
- Directory structure

### /bundle-publish

Prepare bundle for git:

```
/bundle-publish ./my-bundle https://github.com/user/my-bundle
```

Initializes git, creates initial commit, and adds remote.

## Bundle Structure

A bundle is a git repository containing:

- `bundle.json` - Manifest (name, description, plugins, secrets)
- `README.md` - Documentation shown to users
- `mcp.json` - MCP server configuration
- `memory/` - Persistent memory files
- `plugin/` - Skills, commands, hooks, agents

## Best Practices

1. Validate before publishing
2. Use descriptive names
3. Document all commands in README
4. Test your bundle with /bundle-use
