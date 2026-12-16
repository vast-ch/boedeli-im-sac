// A file for the visitor to save, made in the browser.

export function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');

  link.href = url;
  link.download = name;
  // Inside the open dialog or drawer, if any: their focus trap cancels
  // clicks outside them, and so would cancel this one
  const here =
    document.activeElement?.closest('[role="dialog"], dialog') ?? document.body;

  here.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** "Skitour Troneggrat" -> "skitour-troneggrat" */
export const slug = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'event';

/** The app's address, for links in calendar entries. */
export const appUrl = () =>
  new URL(import.meta.env.BASE_URL, window.location.origin).toString();
