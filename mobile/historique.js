import { useEffect, useState } from 'react';
import Storage from 'expo-sqlite/kv-store';

export function useHistorique(nom) {
  const [tout, setTout] = useState(null);

  useEffect(() => {
    Storage.getItem('historique')
      .then(v => setTout(v ? JSON.parse(v) : {}))
      .catch(() => setTout({}));
  }, []);

  useEffect(() => {
    if (tout) Storage.setItem('historique', JSON.stringify(tout));
  }, [tout]);

  const echanges = tout?.[nom] || [];
  const ajouter = (q, r, x) =>
    setTout(t => ({ ...t, [nom]: [...(t?.[nom] || []), { q, r, x }] }));
  
  const effacer = () => setTout(t => ({ ...t, [nom]: [] }));

  return { echanges, ajouter, effacer };
}