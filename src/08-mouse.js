// ---------- the studio is mouse only ----------
// Hand control is left out of the studio's page, as it is from the review site's: the engine's own stand-in
// (08-hands-off.js) covers what the rest of the page mentions. These four are what its test hooks name besides.
function htIngest() {} function calibFinish() {} function calBuild() {} function camFillPickers() {}
for (const id in CASES) CASES[id].noHands = true; // every case begins with the mouse: the engine then offers the one button, Begin
DEPTH.auto = true; // Auto depth is on to start; what someone has saved for themselves replaces it when the page is wired (09-main.js)
