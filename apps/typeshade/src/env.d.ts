/// <reference types="astro/client" />
/// <reference types="@webgpu/types" />

// The URL of the declarations the Playground's host.ts is checked against
// (scripts/playground-host-types.mjs).
declare module 'virtual:playground-host-types' {
  const url: string;
  export default url;
}

// The TypeScript wasm build the compiler runs on, with gzip (scripts/compiler-wasm.mjs).
declare module 'virtual:compiler-wasm' {
  export const url: string;
  /** The size of the file at `url`. */
  export const bytes: number;
}
