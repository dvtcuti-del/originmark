import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';

interface Props {
  value: string;
  size?: number;
  className?: string;
}

export function QrCode({ value, size = 128, className = '' }: Props) {
  const [markup, setMarkup] = useState('');
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    QRCode.toString(value || ' ', {
      type: 'svg',
      margin: 0,
      errorCorrectionLevel: 'M',
      color: { dark: '#14120F', light: '#00000000' },
    })
      .then((svg) => {
        if (mounted.current) setMarkup(svg);
      })
      .catch(() => {
        if (mounted.current) setMarkup('');
      });
    return () => {
      mounted.current = false;
    };
  }, [value]);

  return (
    <div
      className={`qr-box ${className}`}
      style={{ width: size, height: size }}
      aria-label="QR"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
