import { memo } from 'react';
export const MAP_WIDTH = 1160, MAP_HEIGHT = 350;
export const PalapaMap = memo(function PalapaMap({ complete }: { complete: boolean }) {
  return <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1160 350" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
    <defs>
      <pattern id="palapa-sea" width="64" height="32" patternUnits="userSpaceOnUse"><rect width="64" height="32" fill="#2a6fb0"/><path d="M4 8H24M32 24H56" stroke="#62b5d4" strokeWidth="2"/><path d="M0 16H8M48 10H60" stroke="#3b8fd0" strokeWidth="3"/></pattern>
      <pattern id="palapa-land" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#5fa83a"/><path d="M2 8H6M12 16H16" stroke="#86bb46" strokeWidth="2"/></pattern>
    </defs>
    <rect width="1160" height="350" fill="url(#palapa-sea)" className="water"/>
    <g fill={complete ? '#f2c14e' : 'url(#palapa-land)'} stroke={complete ? '#fff1a3' : '#c8c580'} strokeWidth="4" strokeLinejoin="miter">
      <path d="M92 46L116 48 139 72 157 79 174 110 197 127 208 151 235 165 250 187 279 209 270 226 246 222 222 204 208 193 187 178 171 151 149 132 136 110 115 95 103 70Z"/>
      <path d="M265 0H291L300 23 315 39 315 61 331 74 342 94 333 105 318 96 306 79 288 65 282 40 270 25Z"/>
      <path d="M337 110H353V119H337Z"/>
      <path d="M315 245L346 244 371 249 406 252 430 256 456 256 476 261 515 267 538 279 524 289 486 282 455 279 433 276 404 274 375 268 344 266 322 260Z"/>
      <path d="M560 275L576 276 584 285 577 292 561 288Z"/>
      <path d="M603 280L618 282 621 291 605 293Z"/>
      <path d="M637 289L657 285 670 293 662 300 642 299Z"/>
      <path d="M687 292L714 293 731 298 759 295 767 303 750 309 726 308 705 304 689 303Z"/>
      <path d="M737 326L761 318 785 320 778 332 751 337Z"/>
      <path d="M479 76L499 69 511 52 544 54 565 66 591 65 611 85 615 114 604 132 612 148 599 168 578 180 568 203 542 207 527 192 503 195 493 176 479 166 466 143 466 111Z"/>
      <path d="M690 133L700 109 724 101 743 78 756 85 746 107 721 123 714 144 736 142 751 125 770 124 773 137 755 150 739 159 742 181 758 206 747 220 734 201 724 180 711 173 705 197 693 211 684 206 691 180 688 160 674 148 659 145 651 129 663 119 678 135Z"/>
      <path d="M809 185L822 187 828 203 819 212 811 199Z"/>
      <path d="M914 95L922 83 930 87 927 106 939 119 935 132 921 123 915 110Z"/>
      <path d="M945 179L968 176 986 181 1007 179 1016 188 1000 196 980 193 964 196 944 188Z"/>
      <path d="M931 211H941L945 220 934 224Z"/>
      <path d="M877 165L889 162 895 175 883 182Z"/>
      <path d="M1075 161L1101 159 1122 172 1138 188 1160 196V285L1134 276 1116 251 1094 247 1086 231 1064 226 1057 207 1072 194Z"/>
    </g>
    <g fill={complete ? '#d6a137' : '#2f6b2f'} opacity=".85">
      <path d="M134 94L149 74 159 111ZM180 149L191 127 202 159ZM511 126L529 95 547 131ZM550 162L565 128 582 164ZM371 260L381 250 393 264ZM437 269L448 258 459 271ZM696 155L707 136 715 157Z"/>
    </g>
    <g fill="#f2e2b8"><path d="M69 265V303H93Z"/><path d="M1037 46V78H1058Z"/></g><path d="M60 305H98L90 313H68ZM1029 80H1063L1055 88H1036Z" fill="#7e2a1c"/>
    <g transform="translate(1090 50)" stroke="#f2e2b8" fill="none" strokeWidth="2"><path d="M0-24V24M-24 0H24"/><path d="M0-24L7 0 0 24-7 0Z" fill="#f2c14e"/><path d="M-24 0L0-7 24 0 0 7Z"/></g>
    {complete && <rect width="1160" height="350" fill="#f2c14e" opacity=".1"/>}
  </svg>;
});
