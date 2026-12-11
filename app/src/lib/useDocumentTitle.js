import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · blueberryg` : 'blueberryg — Play free browser games';
  }, [title]);
}
