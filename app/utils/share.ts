/**
 * Share a link: the phone's share sheet where there is one, else copied to
 * the clipboard. Says which, so the button can say "Copied".
 */
export async function shareLink(
  url: string,
  title: string,
): Promise<'shared' | 'copied' | 'cancelled'> {
  if (navigator.share) {
    try {
      await navigator.share({ title, url });

      return 'shared';
    } catch {
      return 'cancelled';
    }
  }

  await navigator.clipboard.writeText(url);

  return 'copied';
}
