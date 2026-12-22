/* The page's entrance: the logo's, then the contact form's.

   The three words rise into place, fading in. The possum falls and lands on "BRUSH", which
   until then is an evenly set word. The landing knocks its letters to where the finished logo
   has them, and the possum's body sinks onto its paw and comes back to rest.

   As the possum lands the contact form comes in, the way the contact forms do on Charlie's
   WAR and Dinawan's Connection sites: its box rises and fades in, and inside it each row
   rises and fades in, one after the other.

   index.html holds the finished logo and the form, so the page is right with no script. The
   logo's measures here are the drawing's own (the units its paths are written in), whatever
   size it is shown at. The form's are pixels. */
(function () {
  const logo = document.querySelector(".logo");
  if (!logo) return;
  const form = document.querySelector(".contact");

  // css/style.css keeps the logo and the form unseen until this, so that neither is seen
  // whole and then begun again.
  const show = (part) => { if (part) part.style.visibility = "visible"; };

  // No entrance, the finished page at once: GSAP did not come; the visitor has asked their
  // device for less motion; or the scripts were slow and the page is already on show
  // (style.css shows it after 3 seconds whatever happens).
  if (!window.gsap || window.matchMedia("(prefers-reduced-motion: reduce)").matches || performance.now() > 3000) {
    show(logo);
    show(form);
    return;
  }

  const U_TURN = 10.294;      // degrees, top to the right: how the U sits in the finished logo
  const U_ABOUT = "980 730";  // the point that turn is about
  const U_RAISED = -12.7;     // upright, the U stands this much higher: its top level with the H's
  // Before the landing "BRUSH" is an evenly set word: B and R stand this far right of, and this
  // far under, their places in the finished logo, so every gap is 34.4 and all five share a line.
  const B_RIGHT = 35.8, R_RIGHT = 45.2, BR_DOWN = 15.6;
  // Before the landing the S stands turned back this many degrees (counter-clockwise) about
  // its own middle, so that it reads upright beside the U and the H.
  const S_BACK = -2, S_ABOUT = "1203.9 710.1";
  // The landing settles: the possum's body sinks onto the paw it lands on, then rises back.
  // The paw is the possum's lowest point, and the sinking is about it, so the paw stays put.
  const POSSUM_PAW = "845 796.5";
  const SINK_TALL = 0.93, SINK_WIDE = 1.03;
  // The words come in first: each fades in while it moves up to its place from this far under.
  const WORDS_RISE = 500;
  // The fall takes this long, and the possum lands this long before the last word's move ends.
  const FALL = 0.7, LANDS_EARLY = 0.1;
  // The form's entrance, in the two other sites' own figures (Dinawan's app/contact/page.tsx,
  // which WAR's "reveal-block" and "reveal-row" copy). The box rises 56px over 0.86s, starting
  // 0.12s in; each row rises 30px over 0.68s, the first 0.24s in and each next one 0.08s after
  // the one before. Here "in" is counted from the possum's landing.
  const BOX_RISE = 56, BOX_TAKES = 0.86, BOX_AFTER = 0.12;
  const ROW_RISE = 30, ROW_TAKES = 0.68, ROWS_AFTER = 0.24, ROW_APART = 0.08;

  const possum = logo.querySelector("#possum");
  const u = logo.querySelector("#letter-u");
  const b = logo.querySelector("#letter-b");
  const r = logo.querySelector("#letter-r");
  const s = logo.querySelector("#letter-s");
  const words = ["#word-brush", "#word-tail", "#word-media"].map((id) => logo.querySelector(id));

  // The U's turn is written on it in the page, so that the logo is right with no script. From
  // here GSAP sets the turn, and it must start from a U with nothing written on it.
  u.removeAttribute("transform");

  // How far up puts the possum's lowest point above the top of the window. Measured once,
  // here, while the possum is in its place: given to GSAP as a function it is measured again
  // after the possum has been lifted, and comes out as nothing.
  const above = -(possum.getBoundingClientRect().bottom + 20) / logo.getScreenCTM().a;

  // Set here, while the possum is in its place: GSAP reads a point given in the drawing's
  // measures through whatever move is on the possum at that moment.
  gsap.set(possum, { svgOrigin: POSSUM_PAW });

  const entrance = gsap.timeline()
    .fromTo(words,
      { y: WORDS_RISE, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.9, ease: "power2.out", stagger: 0.1 })
    // Placed from the end of the words' move, back by the fall's own length and the tenth.
    .fromTo(possum, { y: above }, { y: 0, duration: FALL, ease: "power2.in" }, "-=" + (FALL + LANDS_EARLY))
    // ">" is the end of the fall. With no place given the label would go to the end of
    // everything so far, which is the last word's arrival, a tenth after the landing.
    .addLabel("lands", ">")
    .to(possum, { scaleX: SINK_WIDE, scaleY: SINK_TALL, duration: 0.1, ease: "power2.out" }, "lands")
    .to(possum, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "back.out(2.5)" }, "lands+=0.1")
    .fromTo(u,
      { svgOrigin: U_ABOUT, rotation: 0, y: U_RAISED },
      { rotation: U_TURN, y: 0, duration: 0.5, ease: "back.out(1.7)" },
      "lands")
    .fromTo(b, { x: B_RIGHT, y: BR_DOWN }, { x: 0, y: 0, duration: 0.5, ease: "back.out(1.7)" }, "lands")
    .fromTo(r, { x: R_RIGHT, y: BR_DOWN }, { x: 0, y: 0, duration: 0.5, ease: "back.out(1.7)" }, "lands")
    .fromTo(s, { svgOrigin: S_ABOUT, rotation: S_BACK }, { rotation: 0, duration: 0.5, ease: "back.out(1.7)" }, "lands");

  // GSAP holds the form and its rows unseen from here until each one's turn. Once a part has
  // arrived its move and its fade are taken off it, so at rest it is as the stylesheet has it.
  if (form) {
    entrance
      .fromTo(form,
        { autoAlpha: 0, y: BOX_RISE },
        { autoAlpha: 1, y: 0, duration: BOX_TAKES, ease: "power3.out", clearProps: "transform,opacity" },
        "lands+=" + BOX_AFTER)
      .fromTo(form.querySelectorAll(".row"),
        { autoAlpha: 0, y: ROW_RISE },
        { autoAlpha: 1, y: 0, duration: ROW_TAKES, ease: "power3.out", stagger: ROW_APART, clearProps: "transform,opacity" },
        "lands+=" + ROWS_AFTER);
  }

  // Every part of the logo now stands at its start, so the logo can be seen.
  show(logo);
})();
