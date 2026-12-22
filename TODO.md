## Deuda técnica conocida

- [ ] `pnpm@9.15.0`: migrar a pnpm 10.x. Implica mover `pnpm.overrides` de
      `package.json` a `pnpm-workspace.yaml` y revisar `onlyBuiltDependencies`.
- [ ] Vulnerabilidades sin fix:
  - `braces@3.0.3`: sin versión parcheada. Dev-only (eslint), impacto real 0.
  - `esbuild@0.18.20`: dev-only vía drizzle-kit. Riesgo bajo.
