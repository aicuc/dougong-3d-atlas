# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| `1.1.x` | :white_check_mark: Yes |
| `1.0.x` | :white_check_mark: Security fixes |

## Zero-Dependency Security Posture

`guangou-dougong-3d-atlas` runs with **zero external npm runtime or dev dependencies**, eliminating third-party supply-chain risk:
- Pure client-side static ES Modules + bundled MIT-licensed `Three.js` (`src/vendor/`).
- No user telemetry, no cookies, no external API calls, and strict path-traversal protection in `scripts/dev-server.mjs`.

## Reporting a Vulnerability

If you discover a security issue (e.g., DOM XSS in URL parameter handling or Web Component attribute parsing), please open a [GitHub Security Advisory](https://github.com/aicuc/dougong-3d-atlas/security/advisories/new) rather than a public issue. We respond within 48 hours.
