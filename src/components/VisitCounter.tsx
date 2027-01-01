import { useEffect, useState } from 'react';

export function VisitCounter() {
  const [count, setCount] = useState(1240);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem('viva_visitas') || '1240');
      const next = saved + 1;
      localStorage.setItem('viva_visitas', String(next));
      setCount(next);
    } catch {
      // se falhar, mostra só o número
    }
  }, []);

  return (
    <div style={{ textAlign: 'center', color: '#888', fontSize: '13px', padding: '10px' }}>
      👀 {count.toLocaleString()} pessoas já visitaram o VIVA+
    </div>
  );
}
