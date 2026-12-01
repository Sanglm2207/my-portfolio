export interface CommenterCookieData {
  authorName: string;
  authorPhone: string;
}

const COOKIE_NAME = 'portfolio_commenter';

export const getCommenterFromCookie = (): CommenterCookieData | null => {
  const cookies = document.cookie.split('; ');
  const target = cookies.find((row) => row.startsWith(`${COOKIE_NAME}=`));
  if (!target) return null;

  try {
    const rawValue = decodeURIComponent(target.split('=')[1]);
    const parsed = JSON.parse(rawValue) as CommenterCookieData;
    if (parsed.authorName && parsed.authorPhone) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};