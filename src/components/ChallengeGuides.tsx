import React from 'react';

interface ChallengeGuidesProps {
  guideId: 'flower' | 'butterfly' | 'landscape';
}

export const ChallengeGuides: React.FC<ChallengeGuidesProps> = ({ guideId }) => {
  if (guideId === 'flower') {
    const petalAngles = [0, 45, 90, 135, 180, 225, 270, 315];
    return (
      <svg
        viewBox="0 0 1200 800"
        className="pointer-events-none absolute inset-0 h-full w-full select-none"
        aria-hidden="true"
      >
        <g
          fill="none"
          stroke="#9B7EC8"
          strokeOpacity="0.42"
          strokeWidth="3.5"
          strokeDasharray="10 8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Stem */}
          <path d="M 600 415 C 612 520, 588 615, 560 725" />

          {/* Left Leaf */}
          <path d="M 595 575 C 520 560, 470 515, 455 465 C 510 475, 565 510, 595 575 Z" />
          <path d="M 590 570 C 545 540, 505 510, 472 480" strokeDasharray="6 8" />

          {/* Right Leaf */}
          <path d="M 602 535 C 675 515, 725 470, 745 418 C 685 430, 635 468, 602 535 Z" />
          <path d="M 606 530 C 652 500, 692 468, 725 435" strokeDasharray="6 8" />

          {/* Petals */}
          <g transform="translate(600, 290)">
            {petalAngles.map((angle) => (
              <ellipse
                key={angle}
                cx="0"
                cy="-112"
                rx="46"
                ry="80"
                transform={`rotate(${angle})`}
              />
            ))}
          </g>

          {/* Flower Center */}
          <circle cx="600" cy="290" r="64" stroke="#C59B27" strokeOpacity="0.55" />
          <circle cx="582" cy="276" r="5" />
          <circle cx="614" cy="272" r="5" />
          <circle cx="620" cy="304" r="5" />
          <circle cx="585" cy="308" r="5" />
          <circle cx="600" cy="290" r="5" />
        </g>
      </svg>
    );
  }

  if (guideId === 'butterfly') {
    return (
      <svg
        viewBox="0 0 1200 800"
        className="pointer-events-none absolute inset-0 h-full w-full select-none"
        aria-hidden="true"
      >
        <g
          fill="none"
          stroke="#9B7EC8"
          strokeOpacity="0.42"
          strokeWidth="3.5"
          strokeDasharray="10 8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Body & Head */}
          <circle cx="600" cy="265" r="26" />
          <ellipse cx="600" cy="435" rx="28" ry="150" />

          {/* Antennae */}
          <path d="M 590 242 C 565 180, 535 140, 495 145" />
          <circle cx="490" cy="147" r="8" />
          <path d="M 610 242 C 635 180, 665 140, 705 145" />
          <circle cx="710" cy="147" r="8" />

          {/* Left Upper Wing */}
          <path d="M 574 355 C 470 190, 235 135, 195 245 C 165 328, 250 435, 365 448 C 445 456, 520 422, 572 395 Z" />
          {/* Left Upper Wing Pattern */}
          <ellipse cx="340" cy="295" rx="76" ry="42" transform="rotate(20 340 295)" strokeDasharray="6 8" />
          <circle cx="255" cy="245" r="22" stroke="#C59B27" strokeOpacity="0.5" />

          {/* Right Upper Wing */}
          <path d="M 626 355 C 730 190, 965 135, 1005 245 C 1035 328, 950 435, 835 448 C 755 456, 680 422, 628 395 Z" />
          {/* Right Upper Wing Pattern */}
          <ellipse cx="860" cy="295" rx="76" ry="42" transform="rotate(-20 860 295)" strokeDasharray="6 8" />
          <circle cx="945" cy="245" r="22" stroke="#C59B27" strokeOpacity="0.5" />

          {/* Left Lower Wing */}
          <path d="M 572 415 C 460 445, 300 475, 295 575 C 292 655, 395 695, 480 650 C 535 620, 564 548, 578 492 Z" />
          <circle cx="420" cy="568" r="38" strokeDasharray="6 8" />

          {/* Right Lower Wing */}
          <path d="M 628 415 C 740 445, 900 475, 905 575 C 908 655, 805 695, 720 650 C 665 620, 636 548, 622 492 Z" />
          <circle cx="780" cy="568" r="38" strokeDasharray="6 8" />
        </g>
      </svg>
    );
  }

  // Landscape guide
  return (
    <svg
      viewBox="0 0 1200 800"
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
      aria-hidden="true"
    >
      <g
        fill="none"
        stroke="#9B7EC8"
        strokeOpacity="0.4"
        strokeWidth="3.5"
        strokeDasharray="10 8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Sun */}
        <circle cx="600" cy="195" r="68" stroke="#C59B27" strokeOpacity="0.55" />
        <line x1="600" y1="88" x2="600" y2="112" stroke="#C59B27" strokeOpacity="0.55" />
        <line x1="600" y1="278" x2="600" y2="302" stroke="#C59B27" strokeOpacity="0.55" />
        <line x1="492" y1="195" x2="516" y2="195" stroke="#C59B27" strokeOpacity="0.55" />
        <line x1="684" y1="195" x2="708" y2="195" stroke="#C59B27" strokeOpacity="0.55" />
        <line x1="525" y1="120" x2="542" y2="137" stroke="#C59B27" strokeOpacity="0.55" />
        <line x1="658" y1="253" x2="675" y2="270" stroke="#C59B27" strokeOpacity="0.55" />
        <line x1="675" y1="120" x2="658" y2="137" stroke="#C59B27" strokeOpacity="0.55" />
        <line x1="542" y1="253" x2="525" y2="270" stroke="#C59B27" strokeOpacity="0.55" />

        {/* Left Cloud */}
        <path d="M 190 220 C 160 220, 152 182, 182 174 C 190 142, 236 136, 255 162 C 282 152, 314 172, 308 198 C 325 204, 322 224, 298 224 Z" />

        {/* Right Cloud */}
        <path d="M 855 190 C 828 190, 822 155, 850 148 C 862 118, 912 114, 932 140 C 962 132, 992 155, 984 180 C 1002 186, 996 200, 974 200 Z" />

        {/* Distant Hills */}
        <path d="M 40 460 C 180 335, 340 345, 515 445" />
        <path d="M 465 440 C 600 375, 735 350, 1160 445" />

        {/* Foreground Rolling Hills */}
        <path d="M 40 535 C 215 468, 370 495, 520 548" />
        <path d="M 655 552 C 800 492, 980 482, 1160 545" />

        {/* Winding River */}
        <path d="M 555 435 C 515 470, 625 495, 545 555 C 460 618, 295 660, 415 760" />
        <path d="M 595 435 C 570 468, 695 500, 635 568 C 585 628, 535 662, 855 760" />

        {/* Tree 1 */}
        <path d="M 818 538 L 818 425" />
        <path d="M 818 432 C 760 432, 745 362, 775 318 C 788 282, 848 282, 862 318 C 892 362, 875 432, 818 432 Z" />

        {/* Tree 2 */}
        <path d="M 962 522 L 962 385" />
        <path d="M 962 398 C 896 398, 882 318, 912 268 C 930 225, 996 225, 1012 268 C 1044 318, 1026 398, 962 398 Z" />
      </g>
    </svg>
  );
};
