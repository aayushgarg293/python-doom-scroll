// Bundled illustrations (a pack's art/ folder): the bundler turns an import into an image source.
declare module '*.png' {
  const source: number;
  export default source;
}
