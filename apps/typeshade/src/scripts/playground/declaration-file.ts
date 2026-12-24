import { DECLARATION_URI, type LanguageClient } from '../playground-language.ts';

/** The language of the declaration file. It is not `typescript`, so Monaco's TypeScript worker
 *  never takes the text into its program, and no provider of the page asks the language service
 *  about it. It is coloured by TypeScript's own tokenizer. */
export const DECLARATION_LANGUAGE = 'typeshade-declarations';

/** Registers the declaration language with the grammar and the bracket rules Monaco's
 *  `typescript` loads. A Monaco that stops offering them leaves the text uncoloured. */
async function registerDeclarationLanguage(monaco: any): Promise<void> {
  if (monaco.languages.getLanguages().some((l: any) => l.id === DECLARATION_LANGUAGE)) return;
  monaco.languages.register({ id: DECLARATION_LANGUAGE });
  const typescript = monaco.languages.getLanguages().find((l: any) => l.id === 'typescript');
  const grammar = await typescript?.loader?.();
  if (!grammar) return;
  monaco.languages.setLanguageConfiguration(DECLARATION_LANGUAGE, grammar.conf);
  monaco.languages.setMonarchTokensProvider(DECLARATION_LANGUAGE, grammar.language);
}

/** The model of the declaration file, made the first time something points into it. It is not a
 *  file of the workspace: no link, download, compile or host.ts reads it. */
export function createDeclarationFile(
  monaco: any,
  client: LanguageClient | undefined,
  version: () => number,
) {
  let model: any;
  let pending: Promise<any> | undefined;
  const make = async (): Promise<any> => {
    const text = await client?.request('declarationFile', DECLARATION_URI, version(), {});
    if (text === undefined) return undefined;
    await registerDeclarationLanguage(monaco);
    model = monaco.editor.createModel(
      text,
      DECLARATION_LANGUAGE,
      monaco.Uri.parse(DECLARATION_URI),
    );
    // The editor is read-only over it, but the preview inside a peek widget is an editor of its
    // own, so an edit made there is taken back.
    model.onDidChangeContent(() => {
      if (model.getValue() !== text) model.setValue(text);
    });
    return model;
  };
  return {
    get model() {
      return model;
    },
    /** The model, or undefined when the worker did not answer; the next call asks again. */
    ensure(): Promise<any> {
      if (model) return Promise.resolve(model);
      pending ??= make().finally(() => {
        pending = undefined;
      });
      return pending;
    },
  };
}
