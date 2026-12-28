// The pictures of the home page use no part of the compiler's runtime: they have their own host code
// (scripts/picture-shaders.mjs). A production build of the Vite plugin adds a part to each module that
// holds one of the part's words, such as `write`, or `array` in a WGSL string (compiler change 0220,
// surface §69), and takes no option to leave a module out. This wraps the plugin that adds them, so
// that it passes over the modules of `src/pictures/`. The build's early-picture check still reads the
// home page's first load, and fails if the runtime is back.

const PICTURES = '/src/pictures/';

/** `plugin` is what `typeshade()` returns. A pin that adds the parts another way stops the build. */
export function picturesWithoutParts(plugin) {
  const options = plugin.options;
  if (typeof options !== 'function')
    throw new Error('[pictures-without-parts] the typeshade plugin has no options hook');
  return {
    ...plugin,
    options(input) {
      const result = options.call(this, input);
      // The serve command adds no plugin.
      if (!result?.plugins) return result;
      const parts = result.plugins.at(-1);
      if (parts?.name !== 'typeshade:parts' || typeof parts.transform?.handler !== 'function')
        throw new Error('[pictures-without-parts] the parts plugin is not the last one added');
      const handler = parts.transform.handler;
      const wrapped = {
        ...parts,
        transform: {
          ...parts.transform,
          async handler(code, id) {
            if (id.replaceAll('\\', '/').includes(PICTURES)) return null;
            return handler.call(this, code, id);
          },
        },
      };
      return { ...result, plugins: [...result.plugins.slice(0, -1), wrapped] };
    },
  };
}
