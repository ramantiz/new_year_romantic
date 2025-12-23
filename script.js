document.addEventListener('DOMContentLoaded', () => {
    gsap.registerPlugin(MotionPathPlugin);
    // Note: MorphSVG, DrawSVG, Physics2D are premium. If they fail to load, animations relying on them will break or do nothing.
    // I've added safety checks where possible or wrapped in try-catch blocks implicitly by function scope.

    // Music Control
    const musicBtn = document.getElementById('music-toggle');
    let isPlaying = false;
    const audio = new Audio('christmas-jazz-christmas-holiday-347485.mp3');
    audio.loop = true;

    musicBtn.addEventListener('click', () => {
        if (isPlaying) {
            audio.pause();
            musicBtn.textContent = '🎵';
            musicBtn.style.opacity = '0.7';
        } else {
            audio.play().catch(e => console.log("Audio file not found or autoplay blocked:", e));
            musicBtn.textContent = '🔇';
            musicBtn.style.opacity = '1';
        }
        isPlaying = !isPlaying;
    });

    // --- User's Provided GSAP Logic ---
    // Wrapped in a function to keep variables scoped
    (function () {
        // Helper to randomize opacity
        function r(a) {
            gsap.killTweensOf(a, { opacity: true });
            gsap.fromTo(a, { opacity: 1 }, { duration: 0.07, opacity: Math.random(), repeat: -1 });
        }

        // Helper to emit particles
        function t(a) {
            if (e) {
                a = l[d];
                // Sync position with particle container
                gsap.set(a, {
                    x: gsap.getProperty(".pContainer", "x"),
                    y: gsap.getProperty(".pContainer", "y"),
                    scale: m()
                });

                // Physics2D animation (Requires Premium Plugin)
                if (gsap.plugins.physics2d) {
                    gsap.timeline().to(a, {
                        duration: gsap.utils.random(0.61, 6),
                        physics2D: {
                            velocity: gsap.utils.random(-23, 23),
                            angle: gsap.utils.random(-180, 180),
                            gravity: gsap.utils.random(-6, 50)
                        },
                        scale: 0,
                        rotation: gsap.utils.random(-123, 360),
                        ease: "power1",
                        onStart: r,
                        onStartParams: [a],
                        onRepeat: function (b) {
                            gsap.set(b, { scale: m() })
                        },
                        onRepeatParams: [a]
                    });
                } else {
                    // Fallback if Physics2D is missing
                    gsap.timeline().to(a, {
                        duration: gsap.utils.random(0.61, 6),
                        x: "+=" + gsap.utils.random(-100, 100),
                        y: "+=" + gsap.utils.random(100, 300),
                        scale: 0,
                        rotation: gsap.utils.random(-123, 360),
                        ease: "power1",
                        onStart: r,
                        onStartParams: [a]
                    });
                }

                d++;
                d = 201 <= d ? 0 : d;
            }
        }

        // Setup
        if (typeof MorphSVGPlugin !== 'undefined') {
            MorphSVGPlugin.convertToPath("polygon");
        } else {
            console.warn("MorphSVGPlugin not loaded. Polygons might not morph correctly.");
        }

        document.querySelector(".pContainer");
        var u = document.querySelector(".mainSVG");
        document.querySelector("#star");
        var c = document.querySelector(".sparkle");
        document.querySelector("#tree"); // This might be null if ID is missing in SVG, but logic continues

        var e = true,
            n = "#E8F6F8 #ACE8F8 #F6FBFE #A2CBDC #B74551 #5DBA72 #910B28 #910B28 #446D39".split(" "),
            p = ["#star", "#circ", "#cross", "#heart"],
            l = [],
            d = 0;

        gsap.set("svg", { visibility: "visible" });
        gsap.set(c, { transformOrigin: "50% 50%", y: -100 });

        // Function to extract points from path
        c = function (a) {
            var b = [],
                f = MotionPathPlugin.getRawPath(a)[0];
            f.forEach(function (v, g) {
                var h = {};
                h.x = f[2 * g];
                h.y = f[2 * g + 1];
                g % 2 && b.push(h);
            });
            return b;
        };

        // This might fail if MotionPathPlugin isn't ready or paths are weird, but standard MotionPathPlugin helps
        // Note: 'c' was reassigned from querySelector to function. In JS this is valid but confusing.
        // I will keep the variable name to match user logic.

        // Check if paths exist
        if (!document.querySelector(".treePath")) return;

        // We need to re-assign 'c' variable to avoid conflict or use a new one. 
        // The user code reuses 'c'. Let's follow it.
        var getPathPoints = c;

        var q = getPathPoints(".treeBottomPath");

        // Main timeline
        var mainTl = gsap.timeline({ delay: 0, repeat: 0 });
        var k, m = gsap.utils.random(0.5, 3, 0.001, true);

        // Create particles
        (function () {
            for (var a = 201, b; - 1 < --a;) {
                var sourceId = p[a % p.length];
                var sourceEl = document.querySelector(sourceId);
                if (sourceEl) {
                    b = sourceEl.cloneNode(true);
                    u.appendChild(b);
                    b.setAttribute("fill", n[a % n.length]);
                    b.setAttribute("class", "particle");
                    l.push(b);
                    gsap.set(b, {
                        x: -100,
                        y: -100,
                        transformOrigin: "50% 50%"
                    });
                }
            }
        })();

        // Animation sequence
        (function () {
            k = gsap.timeline({ onUpdate: t });
            k.to(".pContainer, .sparkle", {
                duration: 6,
                motionPath: {
                    path: ".treePath",
                    autoRotate: false
                },
                ease: "linear"
            }).to(".pContainer, .sparkle", {
                duration: 1,
                onStart: function () {
                    e = false;
                },
                x: q[0].x,
                y: q[0].y
            }).to(".pContainer, .sparkle", {
                duration: 2,
                onStart: function () {
                    e = true;
                },
                motionPath: {
                    path: ".treeBottomPath",
                    autoRotate: false
                },
                ease: "linear"
            }, "-=0")

            // DrawSVG Fallback
            if (gsap.plugins.drawsvg) {
                k.from(".treeBottomMask", {
                    duration: 2,
                    drawSVG: "0% 0%",
                    stroke: "#FFF",
                    ease: "linear"
                }, "-=2");
            } else {
                // Simple fade in fallback
                k.from(".treeBottomMask", { duration: 2, opacity: 0 }, "-=2");
            }

        })();

        // Add to main timeline
        if (gsap.plugins.drawsvg) {
            mainTl.from([".treePathMask", ".treePotMask"], {
                drawSVG: "0% 0%",
                stroke: "#FFF",
                stagger: {
                    each: 6
                },
                duration: gsap.utils.wrap([6, 1, 2]),
                ease: "linear"
            });
        } else {
            mainTl.from([".treePathMask", ".treePotMask"], { opacity: 0, duration: 6, stagger: 1 });
        }

        mainTl.from(".treeStar", {
            duration: 3,
            scaleY: 0,
            scaleX: 0.15,
            transformOrigin: "50% 50%",
            ease: "elastic(1,0.5)"
        }, "-=4")
            .to(".sparkle", {
                duration: 3,
                opacity: 0,
                ease: "rough({strength: 2, points: 100, template: linear, taper: both, randomize: true, clamp: false})"
            }, "-=0")
            .to(".treeStarOutline", {
                duration: 1,
                opacity: 1,
                ease: "rough({strength: 2, points: 16, template: linear, taper: none, randomize: true, clamp: false})"
            }, "+=1");

        mainTl.add(k, 0);
        gsap.globalTimeline.timeScale(1.5);

        // Show End Message
        k.vars.onComplete = function () {
            gsap.to('#endMessage .endMessage', { opacity: 1, duration: 2 });
            // Start looping glow on text if not already handled by CSS
        };
    })();
});
