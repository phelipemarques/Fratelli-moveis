import { useId } from "react";

/**
 * Ilustração vetorial da cadeira de barbeiro, inspirada na cadeira real da
 * Bonellos (couro preto capitonê, braços amadeirados, coluna hidráulica).
 * É uma ILUSTRAÇÃO — não uma fotografia. Quando a barbearia enviar o recorte
 * real (PNG transparente), basta preencher `heroMedia.chairCutout`.
 *
 * Grupos marcados com data-part permitem animar peças separadamente.
 */
export function BarberChair({ className }: { className?: string }) {
  const u = useId().replace(/:/g, "");
  const id = (n: string) => `${n}${u}`;
  const url = (n: string) => `url(#${id(n)})`;

  return (
    <svg viewBox="0 0 600 800" className={className} role="img" aria-label="Ilustração de cadeira de barbeiro em couro capitonê">
      <defs>
        <linearGradient id={id("leather")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0c0b09" />
          <stop offset="0.35" stopColor="#1f1b17" />
          <stop offset="0.62" stopColor="#2a241e" />
          <stop offset="0.88" stopColor="#17140f" />
          <stop offset="1" stopColor="#0a0907" />
        </linearGradient>
        <radialGradient id={id("volume")} cx="0.55" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#5a4a38" stopOpacity="0.42" />
          <stop offset="0.6" stopColor="#2a2119" stopOpacity="0.1" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </radialGradient>
        <linearGradient id={id("rim")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#C89B4A" stopOpacity="0" />
          <stop offset="0.7" stopColor="#C89B4A" stopOpacity="0" />
          <stop offset="1" stopColor="#E6C47C" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={id("rimL")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#E6C47C" stopOpacity="0.35" />
          <stop offset="0.25" stopColor="#C89B4A" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("chrome")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0d0c0a" />
          <stop offset="0.22" stopColor="#5d554a" />
          <stop offset="0.34" stopColor="#bfb39f" />
          <stop offset="0.46" stopColor="#3a342d" />
          <stop offset="0.78" stopColor="#1a1714" />
          <stop offset="0.92" stopColor="#c99c52" />
          <stop offset="1" stopColor="#3b2d1a" />
        </linearGradient>
        <linearGradient id={id("disc")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b6253" />
          <stop offset="0.35" stopColor="#24201b" />
          <stop offset="1" stopColor="#0b0a08" />
        </linearGradient>
        <linearGradient id={id("wood")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a5634" />
          <stop offset="0.45" stopColor="#4a3321" />
          <stop offset="1" stopColor="#24180f" />
        </linearGradient>
        <pattern id={id("tuft")} width="46" height="54" patternUnits="userSpaceOnUse" x="8" y="6">
          <path d="M23 0 46 27 23 54 0 27Z" fill="none" stroke="#050403" strokeOpacity="0.75" strokeWidth="2.2" />
          <path d="M23 2 44 27" fill="none" stroke="#e8c98f" strokeOpacity="0.07" strokeWidth="1.2" />
          {[
            [23, 0],
            [0, 27],
            [46, 27],
            [23, 54],
          ].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r="4" fill="#050403" />
              <circle cx={x - 0.8} cy={y - 1} r="1.4" fill="#d9b679" fillOpacity="0.35" />
            </g>
          ))}
        </pattern>
        <clipPath id={id("backClip")}>
          <path d="M178 476 L172 214 Q172 122 300 114 Q428 122 428 214 L422 476 Z" />
        </clipPath>
        <clipPath id={id("seatClip")}>
          <path d="M140 478 Q300 458 460 478 L466 542 Q300 566 134 542 Z" />
        </clipPath>
        <filter id={id("blur")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      {/* Sombra no piso */}
      <ellipse data-part="shadow" cx="300" cy="752" rx="240" ry="26" fill="#000" opacity="0.8" filter={url("blur")} />

      <g data-part="base">
        {/* Disco da base */}
        <ellipse cx="300" cy="730" rx="160" ry="26" fill="#070605" />
        <ellipse cx="300" cy="721" rx="160" ry="25" fill={url("disc")} />
        <ellipse cx="300" cy="721" rx="160" ry="25" fill="none" stroke="#C89B4A" strokeOpacity="0.55" strokeWidth="1.4" />
        <ellipse cx="300" cy="716" rx="62" ry="9" fill="#0d0c0a" />
        {/* Coluna hidráulica */}
        <rect x="272" y="572" width="56" height="146" fill={url("chrome")} />
        <rect x="262" y="676" width="76" height="10" rx="3" fill={url("chrome")} />
      </g>

      <g data-part="frame">
        {/* Estrutura sob o assento */}
        <path d="M168 540 H432 L418 578 H182 Z" fill="#0f0d0b" />
        <path d="M168 540 H432" stroke={url("chrome")} strokeWidth="6" />
        {/* Hastes cromadas até o apoio de pés */}
        <path d="M158 556 C158 594 190 610 214 616" fill="none" stroke={url("chrome")} strokeWidth="8" />
        <path d="M442 556 C442 594 410 610 386 616" fill="none" stroke={url("chrome")} strokeWidth="8" />
        {/* Apoio de pés — o detalhe mais reconhecível da cadeira de barbeiro */}
        <path d="M192 612 H408 L394 658 H206 Z" fill="#15120f" />
        <path d="M192 612 H408 L394 658 H206 Z" fill="none" stroke="#C89B4A" strokeOpacity="0.5" strokeWidth="1.5" />
        <path d="M192 612 H408" stroke={url("chrome")} strokeWidth="5" />
        {[222, 252, 282, 312, 342, 372].map((x) => (
          <path key={x} d={`M${x} 620 L${x - 3} 650`} stroke="#3a332a" strokeWidth="3" strokeLinecap="round" />
        ))}
      </g>

      <g data-part="back">
        {/* Encosto capitonê */}
        <path d="M178 476 L172 214 Q172 122 300 114 Q428 122 428 214 L422 476 Z" fill={url("leather")} />
        <g clipPath={url("backClip")}>
          <rect x="150" y="100" width="300" height="390" fill={url("tuft")} />
          <rect x="150" y="100" width="300" height="390" fill={url("volume")} />
        </g>
        <path d="M178 476 L172 214 Q172 122 300 114 Q428 122 428 214 L422 476" fill="none" stroke="#3a3128" strokeWidth="6" />
        <path d="M178 476 L172 214 Q172 122 300 114 Q428 122 428 214 L422 476" fill="none" stroke={url("rim")} strokeWidth="3" />
        <path d="M178 476 L172 214 Q172 122 300 114" fill="none" stroke={url("rimL")} strokeWidth="2.5" />
        {/* Encosto de cabeça */}
        <rect x="290" y="100" width="20" height="20" fill={url("chrome")} />
        <rect x="226" y="50" width="148" height="56" rx="26" fill={url("leather")} />
        <rect x="226" y="50" width="148" height="56" rx="26" fill={url("volume")} />
        <rect x="226" y="50" width="148" height="56" rx="26" fill="none" stroke={url("rim")} strokeWidth="2.5" />
        <path d="M250 78 H350" stroke="#050403" strokeWidth="2" strokeOpacity="0.8" />
        {[262, 300, 338].map((x) => (
          <circle key={x} cx={x} cy="78" r="3.6" fill="#050403" />
        ))}
      </g>

      <g data-part="sides">
        {/* Painéis laterais em couro, sob os braços */}
        <path d="M124 456 H186 V552 H132 Z" fill={url("leather")} />
        <path d="M476 456 H414 V552 H468 Z" fill={url("leather")} />
        <path d="M476 456 H414 V552 H468 Z" fill="none" stroke={url("rim")} strokeWidth="2" />
        <path d="M124 456 H186 V552 H132 Z" fill="none" stroke="#e6c47c" strokeOpacity="0.12" strokeWidth="1.5" />
        {[480, 512].map((y) => (
          <g key={y}>
            <circle cx="155" cy={y} r="3" fill="#050403" />
            <circle cx="445" cy={y} r="3" fill="#050403" />
          </g>
        ))}
      </g>

      <g data-part="seat">
        <path d="M140 478 Q300 458 460 478 L466 542 Q300 566 134 542 Z" fill={url("leather")} />
        <g clipPath={url("seatClip")}>
          <rect x="130" y="440" width="340" height="140" fill={url("tuft")} opacity="0.85" />
          <rect x="130" y="440" width="340" height="140" fill={url("volume")} />
        </g>
        <path d="M134 542 Q300 566 466 542" fill="none" stroke={url("rim")} strokeWidth="3" />
        <path d="M140 478 Q300 458 460 478" fill="none" stroke="#e6c47c" strokeOpacity="0.22" strokeWidth="1.5" />
      </g>

      <g data-part="arms">
        {/* Braços em madeira (vistos de frente) */}
        <rect x="98" y="408" width="106" height="54" rx="20" fill={url("wood")} />
        <rect x="396" y="408" width="106" height="54" rx="20" fill={url("wood")} />
        <rect x="98" y="408" width="106" height="54" rx="20" fill="none" stroke="#E6C47C" strokeOpacity="0.3" strokeWidth="1.5" />
        <rect x="396" y="408" width="106" height="54" rx="20" fill="none" stroke={url("rim")} strokeWidth="2.5" />
        <path d="M116 420 H186" stroke="#f0d9b0" strokeOpacity="0.25" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M414 420 H484" stroke="#f0d9b0" strokeOpacity="0.32" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="98" y="450" width="106" height="8" fill="#000" opacity="0.25" />
        <rect x="396" y="450" width="106" height="8" fill="#000" opacity="0.25" />
      </g>
    </svg>
  );
}
