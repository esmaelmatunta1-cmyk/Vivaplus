import { useEffect, useState } from 'react';

export function VisitCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    fetch('https://api.countapi.xyz/hit/vivaplus-site/visitas')
      .then(res => res.json())
      .then(data => setCount(data.value))
      .catch(() => setCount(null));
  }, []);

  if (count === null) return null;

  return (
    <div style={{ textAlign: 'center', color: '#888', fontSize: '13px', padding: '10px' }}>
      👀 {count.toLocaleString()} pessoas já visitaram o VIVA+
    </div>
  );
}
