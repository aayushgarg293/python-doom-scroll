// Metro turns imported sound files into asset ids.
declare module '*.wav' {
  const asset: number;
  export default asset;
}
