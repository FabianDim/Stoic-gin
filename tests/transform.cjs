const { createTransformer } = require('babel-jest');

module.exports = createTransformer({
  babelrc: false,
  configFile: false,
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
    '@babel/preset-typescript',
  ],
  plugins: [
    // Vite supplies import.meta.env in the browser. Tests supply explicit env
    // values instead, without loading .env files or altering the Vite build.
    function viteTestEnv({ types: t }) {
      return {
        visitor: {
          MemberExpression(path) {
            if (
              t.isMetaProperty(path.node.object) &&
              path.node.object.meta.name === 'import' &&
              path.node.object.property.name === 'meta' &&
              t.isIdentifier(path.node.property, { name: 'env' })
            ) {
              path.replaceWith(t.memberExpression(t.identifier('process'), t.identifier('env')));
            }
          },
        },
      };
    },
  ],
});
