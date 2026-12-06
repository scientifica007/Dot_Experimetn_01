const browserGlobals=Object.fromEntries([
  'window','document','navigator','localStorage','HTMLElement','FormData','TextEncoder','TextDecoder',
  'Storage','DOMException','innerWidth','getComputedStyle','Blob','URL','crypto','structuredClone','setTimeout','self','Request','caches','fetch','importScripts'
].map(key=>[key,'readonly']));
const nodeGlobals=Object.fromEntries([
  'process','console','Buffer','URL','TextEncoder','TextDecoder','Request','setTimeout'
].map(key=>[key,'readonly']));
const rules={'no-undef':'error','no-unused-vars':['error',{args:'none',caughtErrors:'none'}],'no-unreachable':'error','no-dupe-keys':'error','no-func-assign':'error','no-unsafe-finally':'error','no-constant-binary-expression':'error','no-empty':['error',{allowEmptyCatch:true}]};
export default [
  {ignores:['dist/**','node_modules/**','coverage/**','test-results/**']},
  {files:['src/**/*.js'],languageOptions:{globals:browserGlobals},rules},
  {files:['scripts/**/*.mjs','test/**/*.{js,mjs}'],languageOptions:{globals:nodeGlobals},rules},
  {files:['test/*.browser.mjs','scripts/browser-probe.mjs'],languageOptions:{globals:browserGlobals}}
];
