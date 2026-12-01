import type { PlaygroundCopy } from './contracts.ts';
interface SharingOptions {
  share: HTMLButtonElement;
  copyOutput: HTMLButtonElement;
  copy: PlaygroundCopy;
  publishSource: () => Promise<void>;
  getOutput: () => string;
}
export function bindSharing({ share, copyOutput, copy, publishSource, getOutput }: SharingOptions) {
  const flash = (button: HTMLButtonElement, word: string, back: string): void => {
    button.textContent = word;
    window.setTimeout(() => {
      button.textContent = back;
    }, 1400);
  };

  /** The link Share copies: the page's own URL, whose fragment carries the whole file. */
  const shareLink = async (): Promise<string> => {
    await publishSource();
    return window.location.href;
  };

  share.addEventListener('click', () => {
    // Safari keeps the click's permission to write the clipboard only for a write started in
    // the handler, so the link goes in as a promise where the browser takes one.
    const link = shareLink();
    const written =
      typeof ClipboardItem === 'function' && ClipboardItem.supports?.('text/plain') !== false
        ? navigator.clipboard
            .write([
              new ClipboardItem({
                'text/plain': link.then((text) => new Blob([text], { type: 'text/plain' })),
              }),
            ])
            .catch(async () => navigator.clipboard.writeText(await link))
        : link.then((text) => navigator.clipboard.writeText(text));
    void written.then(() => flash(share, copy.shared, copy.share)).catch(() => {});
  });

  copyOutput.addEventListener('click', () => {
    void navigator.clipboard
      .writeText(getOutput())
      .then(() => flash(copyOutput, copy.copied, copy.copy))
      .catch(() => {});
  });

  return { shareLink };
}
