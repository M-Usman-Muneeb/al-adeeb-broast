/** Hard-edged flame bands behind the scene: flat fills only, no blur, no gradients. Orange tongues rise behind the dishes
 *  (so the red boxes do not melt into the red field) and sink into a deep-red base behind the word (so the letter
 *  windows, which are mostly orange food, stay crisp). */
export function Flames() {
  return (
    <svg className="hero-flames" viewBox="0 0 1440 800" preserveAspectRatio="none" aria-hidden focusable="false">
      <path className="flame-hot" d="M60 560C70 460 160 420 150 300C145 240 115 205 80 170C200 200 270 280 270 370C330 320 345 250 320 170C295 90 330 50 420 10C400 80 430 130 500 180C560 225 590 280 575 350C640 300 665 220 640 130C625 75 650 35 720 0C715 75 760 125 840 175C950 240 990 330 970 420C1040 385 1075 320 1065 240C1055 160 1090 90 1190 40C1165 110 1195 170 1265 215C1345 270 1390 370 1360 560Z" />
      <path className="flame-deep" d="M0 800V330C55 360 110 400 175 395C245 390 285 345 280 285C350 335 395 420 480 425C560 430 605 380 600 320C680 365 715 430 805 430C895 430 935 375 925 310C1000 355 1050 420 1140 420C1230 420 1280 360 1265 290C1330 330 1385 375 1440 370V800Z" />
    </svg>
  );
}
