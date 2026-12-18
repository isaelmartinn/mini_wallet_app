module.exports = {
  forbidden: [
    {
      name: 'no-new-code-in-legacy-folders',
      severity: 'error',
      from: { path: '^src/(features|store|api|services|hooks)/' },
      to: {},
    },
    {
      name: 'domain-depends-only-on-own-domain-and-shared-domain',
      severity: 'error',
      from: { path: '^src/contexts/([^/]+)/domain/' },
      to: { pathNot: ['^src/shared/domain/', '^src/contexts/$1/domain/'] },
    },
    {
      name: 'application-depends-only-on-domain-and-shared-domain',
      severity: 'error',
      from: { path: '^src/contexts/([^/]+)/application/' },
      to: {
        pathNot: [
          '^src/shared/domain/',
          '^src/contexts/$1/(domain|application)/',
          '^src/contexts/[^/]+/index\\.ts$',
        ],
      },
    },
    {
      name: 'infrastructure-does-not-depend-on-presentation-or-core',
      severity: 'error',
      from: { path: '^src/contexts/[^/]+/infrastructure/' },
      to: {
        path: '^src/(core/|shared/presentation/|contexts/[^/]+/presentation/)',
      },
    },
    {
      name: 'presentation-does-not-depend-on-infrastructure',
      severity: 'error',
      from: { path: '^src/(contexts/[^/]+/presentation|shared/presentation)/' },
      to: {
        path: '^src/(contexts/[^/]+/infrastructure|shared/infrastructure)/',
      },
    },
    {
      name: 'shared-domain-is-self-contained',
      severity: 'error',
      from: { path: '^src/shared/domain/' },
      to: {
        path: '^src/(contexts|core|shared/(infrastructure|presentation))/',
      },
    },
    {
      name: 'shared-infrastructure-does-not-depend-on-presentation-or-core',
      severity: 'error',
      from: { path: '^src/shared/infrastructure/' },
      to: {
        path: '^src/(core/|shared/presentation/|contexts/[^/]+/presentation/)',
      },
    },
    {
      name: 'shared-does-not-depend-on-contexts-or-core',
      severity: 'error',
      from: { path: '^src/shared/presentation/' },
      to: { path: '^src/(contexts/|core/)' },
    },
    {
      name: 'contexts-are-accessed-through-their-root-only',
      severity: 'error',
      from: { path: '^src/contexts/([^/]+)/' },
      to: {
        path: '^src/contexts/[^/]+/',
        pathNot: ['^src/contexts/$1/', '^src/contexts/[^/]+/index\\.ts$'],
      },
    },
    {
      name: 'no-circular-dependencies',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: {
      path: '\\.(test|spec|integration\\.test)\\.tsx?$|jest\\.setup\\.js$',
    },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      mainFields: ['main', 'types', 'typings'],
    },
    reporterOptions: { text: { highlightFocused: true } },
  },
};
