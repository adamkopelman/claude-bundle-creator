# bundle-creator

A claude-bundle that helps you create, validate, and publish your own bundles.

## Commands

- `/bundle-init <name>` - Scaffold a new bundle
- `/bundle-validate [path]` - Validate a bundle.json
- `/bundle-publish [path] [remote-url]` - Initialize git and commit

## Usage

```
/bundle-init my-awesome-bundle
```

This creates:
```
my-awesome-bundle/
├── bundle.json
├── README.md
├── mcp.json
├── memory/
│   └── CLAUDE.md
└── plugin/
    ├── skills/
    └── commands/
```

Then validate before publishing:
```
/bundle-validate my-awesome-bundle
```

And publish to git:
```
/bundle-publish my-awesome-bundle https://github.com/user/my-awesome-bundle
```
