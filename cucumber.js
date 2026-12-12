module.exports = {
  default: {
    paths: ['src/**/*.feature'],
    require: ['src/**/*.spec.ts'],
    requireModule: ['tsx/cjs'],
    tags: 'not @wip',
  },
};
