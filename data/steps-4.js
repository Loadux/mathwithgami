/* Graduate topics, folded away under the map until somebody asks. Same shape as steps-1.js. */
(function (r) {
  var S = this.STEPS = this.STEPS || {};

  S.algtop = { main: 'pdfs/algebraic_topology_a_hatcher.pdf', steps: [
    { t: 'Loops that will not shrink', q: 'How do you prove that a hole is there without pointing at it?', s: '1.1 Basic Constructions', p: [34, 48] },
    { t: 'Gluing', q: 'If you know the pieces, do you know the whole?', s: '1.2 Van Kampen’s Theorem', p: [49, 64] },
    { t: 'Unrolling a space', q: 'What does a space look like to somebody who never notices going round in circles?', s: '1.3 Covering Spaces', p: [65, 79] },
    { t: 'Counting holes', q: 'How do you turn a shape into arithmetic?', s: '2.1 Simplicial and Singular Homology', p: [111, 128] },
    { t: 'You cannot comb a sphere', q: 'Why must there always be a place on Earth with no wind?', s: '2.2 Degree', p: [143, 146] },
    { t: 'Cells', q: 'What is the laziest way to compute?', s: '2.2 Cellular Homology', p: [146, 155] } ] };

  S.lie = { main: 'pdfs/lie_groups_lie_algebras_kirillov.pdf', steps: [
    { t: 'Symmetry that flows', q: 'What is a group when its elements form a smooth space?', s: '2.1–2.7 Lie Groups: Basic Definitions', p: [13, 25] },
    { t: 'The group in miniature', q: 'How much of the group can you recover from one point of it?', s: '3.1 Exponential Map', p: [29, 31] },
    { t: 'Measuring disagreement', q: 'How much does the order of two small moves matter?', s: '3.2–3.10 The Commutator; Lie Algebras; so(3) and su(2)', p: [31, 45] },
    { t: 'Acting on spaces', q: 'What can a group of symmetries look like when it acts?', s: '4.1–4.5 Representations of Lie Groups and Lie Algebras', p: [49, 56] },
    { t: 'The ladder', q: 'Why do whole numbers appear when nobody asked for them?', s: '4.8 Representations of sl(2, C)', p: [61, 65] },
    { t: 'Roots', q: 'How does a whole algebra fold up into a small pattern of arrows?', s: '6.6, 7.1–7.3 Root Decomposition; Abstract Root Systems', p: [97, 111] } ] };

  S.alggeo = { main: 'pdfs/algebraic_geometry_j_s_milne.pdf', steps: [
    { t: 'Shapes from equations', q: 'What can you learn about a curve from the functions that live on it?', s: 'Chapter 2, Algebraic Sets', p: [36, 44] },
    { t: 'The dictionary', q: 'When do two sets of equations describe the same shape?', s: '2d–2f The Hilbert Nullstellensatz; Radical Ideals', p: [39, 44] },
    { t: 'Breaking into pieces', q: 'How many shapes are hiding in one set of equations?', s: '2g–2j The Zariski Topology; Irreducible Sets; Regular Maps', p: [44, 50] },
    { t: 'Where it is not smooth', q: 'How do you find the sharp points without drawing anything?', s: '4a–4c, 4h Tangent Spaces and Cones to Plane Curves; the Singular Locus', p: [81, 97] },
    { t: 'Adding the horizon', q: 'Where do parallel lines meet?', s: '6a–6f Projective Varieties', p: [130, 139] },
    { t: 'Counting crossings', q: 'Can you know how often two curves meet before you look?', s: '6n Bézout’s Theorem', p: [152, 153] } ] };

  S.ant = { main: 'pdfs/analytic_number_theory_t_bloom.pdf', steps: [
    { t: 'Functions that know the factors', q: 'How do you undo a sum over divisors?', s: '1. Arithmetic Functions', p: [3, 4] },
    { t: 'On average', q: 'How many divisors does a typical number have?', s: '2–3. Summation; Divisor Function', p: [4, 7] },
    { t: 'Counting primes roughly', q: 'Can school algebra say anything about how many primes there are?', s: '4. Estimates on Prime Numbers', p: [7, 11] },
    { t: 'Sieves', q: 'How do you count what is left after crossing things out?', s: '6–7. Sieve Preliminaries; Selberg’s Sieve', p: [14, 22] },
    { t: 'The zeta function', q: 'What does a function of a complex variable know about primes?', s: '9–10. The Prime Number Theorem; the Zero-Free Region', p: [28, 33] },
    { t: 'Primes in every lane', q: 'Do primes favour some last digits over others?', s: '13–14. Dirichlet Characters; Dirichlet’s Theorem', p: [39, 42] } ] };

  S.brownian = { main: 'pdfs/brownian_motion_morters_peres.pdf', steps: [
    { t: 'A random path', q: 'Can you choose a whole curve at random?', s: '1.1 Lévy’s Construction of Brownian Motion', p: [17, 23] },
    { t: 'Continuous, and never smooth', q: 'How rough can a path be without breaking?', s: '1.2–1.3 Continuity Properties; Nondifferentiability', p: [24, 33] },
    { t: 'Starting afresh', q: 'If the path forgets its past, what can you do with a mirror?', s: '2.2 The Strong Markov Property and the Reflection Principle', p: [50, 57] },
    { t: 'Fair games', q: 'How long does it take a drunkard to reach one of two doors?', s: '2.4 The Martingale Property of Brownian Motion', p: [63, 68] },
    { t: 'Getting lost', q: 'Will a wanderer ever come home?', s: '3.1–3.2 Harmonic Functions; Recurrence and Transience', p: [75, 86] },
    { t: 'Calculus for jagged things', q: 'What does the chain rule become when the squares do not vanish?', s: '7.1 Stochastic Integrals with Respect to Brownian Motion', p: [200, 210] } ] };

  S.cat = { main: 'pdfs/category_theory_t_leinster.pdf', steps: [
    { t: 'Arrows, not insides', q: 'What can you say about a thing if you may only look at the maps in and out of it?', s: '1.1–1.2 Categories; Functors', p: [18, 34] },
    { t: 'What natural means', q: 'When does a construction involve no choices at all?', s: '1.3 Natural Transformations', p: [35, 47] },
    { t: 'The best answer from the other side', q: 'Is there always a cheapest way to go there and back?', s: '2.1–2.2 Adjoints: Definition and Examples; Units and Counits', p: [49, 65] },
    { t: 'You are who you talk to', q: 'Do your relationships pin you down completely?', s: '4.2–4.3 The Yoneda Lemma; Consequences', p: [101, 114] },
    { t: 'One idea, many products', q: 'What do a product of sets and a greatest common divisor have in common?', s: '5.1 Limits: Definition and Examples', p: [115, 133] },
    { t: 'What adjoints carry safely', q: 'Which constructions survive the trip?', s: '6.3 Interactions between Adjoint Functors and Limits', p: [165, 177] } ] };

  S.riem = { main: 'pdfs/riemannian_geometry_s_gudmundsson.pdf', steps: [
    { t: 'A ruler at every point', q: 'How do you measure a road if the ruler changes as you walk?', s: '5. Riemannian Manifolds', p: [63, 77] },
    { t: 'Comparing two arrows', q: 'How do you subtract vectors that live at different points?', s: '6. The Levi-Civita Connection', p: [79, 91] },
    { t: 'Going straight on a curved thing', q: 'What does a straight line mean to an ant?', s: '7. Geodesics', p: [93, 101] },
    { t: 'Firing in every direction', q: 'How far can you trust a straight line to be the shortest way?', s: '7. Geodesics: the exponential map', p: [102, 110] },
    { t: 'Curvature', q: 'Can the ant tell that its world is bent?', s: '8. The Riemann Curvature Tensor', p: [111, 125] },
    { t: 'Neighbours that meet again', q: 'What does curvature do to two people walking side by side?', s: '9. Curvature and Local Geometry', p: [127, 139] } ] };

  S.sobolev = { main: 'pdfs/partial_differential_equations_j_hunter.pdf', steps: [
    { t: 'A derivative for things with corners', q: 'How do you differentiate a function that has no slope?', s: '3.1–3.2 Weak Derivatives; Examples', p: [53, 57] },
    { t: 'Trading derivatives for size', q: 'If the slope is under control, is the function?', s: '3.5–3.7 Sobolev Spaces; Embedding for p less than n', p: [64, 74] },
    { t: 'Asking for less, and getting it', q: 'Can you prove that a solution exists without finding it?', s: '4.1–4.5 The Dirichlet Problem: Weak Form, Poincaré, Existence', p: [97, 106] },
    { t: 'When there is no symmetry', q: 'What if a wind is blowing?', s: '4.6–4.7 General Elliptic PDEs; the Lax–Milgram Theorem', p: [107, 111] },
    { t: 'The notes a region can play', q: 'When does an equation refuse to be solved?', s: '4.8–4.10 Compactness; the Fredholm Alternative; the Spectrum', p: [111, 116] },
    { t: 'Smoother than you asked for', q: 'Why do weak solutions turn out to be real ones?', s: '4.11 Interior Regularity', p: [116, 120] },
    { t: 'Letting time run', q: 'How fast does heat forget?', s: '6.3–6.5 Weak Solutions; Galerkin; Existence', p: [185, 194] } ] };

  S.stoch = { main: 'pdfs/stochastic_calculus_r_van_handel.pdf', steps: [
    { t: 'The best guess', q: 'What should you expect, given what you know so far?', s: '2.1 Conditional Expectations and Martingales: A Trial Run', p: [49, 58] },
    { t: 'No system beats a fair game', q: 'What is wrong with doubling your bet until you win?', s: '2.3 Conditional Expectations and Martingales for Real', p: [63, 69] },
    { t: 'Summing along a rough path', q: 'Does it matter which end of the step you look at?', s: '4.1–4.2 What Is Wrong with the Stieltjes Integral; the Itô Integral', p: [91, 104] },
    { t: 'The chain rule grows a term', q: 'How can a stock have a growing average and still ruin nearly everybody?', s: '4.3–4.4 Some Elementary Properties; the Itô Calculus', p: [105, 110] },
    { t: 'Changing the odds', q: 'Can you make a drift vanish by looking at it differently?', s: '4.5 Girsanov’s Theorem', p: [110, 116] },
    { t: 'Equations with noise in them', q: 'What happens to a ball on a spring in a storm?', s: '5.1–5.2 Stochastic Differential Equations; the Markov Property', p: [121, 129] } ] };

  S.ellip = { main: 'pdfs/elliptic_curves_t_fisher.pdf', steps: [
    { t: 'Adding points', q: 'How can you add two points on a curve?', s: '3–4. Weierstrass Equations; The Group Law', p: [6, 10] },
    { t: 'The curve is a doughnut', q: 'Where have you seen this group before?', b: 'pdfs/elliptic_curves_t_kramer.pdf', s: 'I.3–I.4 Elliptic Curves as Complex Tori; Complex Tori as Elliptic Curves', p: [14, 25] },
    { t: 'Counting on a clock', q: 'How many points can there be if there are only finitely many numbers?', s: '7. Elliptic Curves over Finite Fields', p: [18, 19] },
    { t: 'Points that come back', q: 'How can you tell that a point will never return?', s: '10. The Torsion Subgroup', p: [30, 32] },
    { t: 'Finitely many seeds', q: 'Can a handful of points give you all of them?', s: '12–13. The Mordell–Weil Theorem; Heights', p: [35, 41] },
    { t: 'A pairing of points', q: 'What do the points of a curve know about roots of unity?', s: '14. Dual Isogenies and the Weil Pairing', p: [41, 43] } ] };

  S.ergo = { main: 'pdfs/ergodic_theory_o_sarig.pdf', steps: [
    { t: 'Everything comes back', q: 'If you shake a box long enough, will it ever look the same again?', s: '1.1–1.3 What Is Ergodic Theory; the Abstract Setup', p: [9, 13] },
    { t: 'A world in one piece', q: 'When can a system not be split into two smaller ones?', s: '1.4–1.5 Ergodicity and Mixing; Examples', p: [13, 19] },
    { t: 'Time against space', q: 'Can one traveller see as much as a whole crowd?', s: '2.1–2.2 The Mean and the Pointwise Ergodic Theorem', p: [43, 47] },
    { t: 'When totals fall short', q: 'What if two together are worth less than two apart?', s: '2.5 The Subadditive Ergodic Theorem', p: [56, 60] },
    { t: 'Stirring', q: 'What is the difference between going round and mixing up?', s: '3.1–3.2 The Spectral Approach; Weak Mixing', p: [97, 103] },
    { t: 'Surprise per second', q: 'How can you tell two kinds of chaos apart?', s: '4.1–4.4 Entropy', p: [111, 124] } ] };

  S.learn = { main: 'pdfs/foundations_of_machine_learning_m_mohri.pdf', steps: [
    { t: 'Probably about right', q: 'How many examples do you need before you may trust a rule?', s: '2.1–2.2 The PAC Learning Model; the Consistent Case', p: [26, 36] },
    { t: 'When no rule is perfect', q: 'How far can your score be from the truth?', s: '2.3–2.4 The Inconsistent Case; Generalities', p: [36, 40] },
    { t: 'Infinitely many rules', q: 'How do you count the power of a family that never ends?', s: '3.2–3.3 Growth Function; VC-Dimension', p: [51, 60] },
    { t: 'The widest street', q: 'If many lines work, which one should you choose?', s: '5.1–5.2 Linear Classification; the Separable Case', p: [96, 104] },
    { t: 'Straight lines in a bigger room', q: 'What if no line will do?', s: '6.1–6.2 Kernel Methods; Positive Definite Symmetric Kernels', p: [122, 133] },
    { t: 'Many weak voices', q: 'Can a crowd of poor guessers become an expert?', s: '7.1–7.2 Boosting; AdaBoost', p: [162, 171] },
    { t: 'Learning by being wrong', q: 'How often must you be wrong before you know whom to trust?', s: '8.1–8.2.1 On-Line Learning; the Halving Algorithm', p: [195, 198] } ] };

  S.model = { main: 'pdfs/model_theory_weiss_dmello.pdf', steps: [
    { t: 'From finite to infinite', q: 'What can a language not say?', s: '2. The Compactness Theorem', p: [16, 18] },
    { t: 'Two worlds, one story', q: 'Can two different worlds agree about every sentence?', s: '2. The Löwenheim–Skolem Theorem; the Łoś–Vaught Test', p: [22, 25] },
    { t: 'Infinitely small, and legal', q: 'Were the inventors of calculus right after all?', s: '3. Diagrams and Embeddings', p: [26, 30] },
    { t: 'Getting rid of “there exists”', q: 'What do the real numbers look like through a formula?', s: '6. Submodel Completeness', p: [47, 51] },
    { t: 'A small universe', q: 'How can a countable world contain an uncountable set?', b: 'pdfs/forcing_t_chow.pdf', s: '1–4. Models of ZFC; Powersets and Absoluteness', p: [1, 7] },
    { t: 'A number with no habits', q: 'How do you describe something new using only old words?', b: 'pdfs/forcing_a_shani.pdf', s: '3. Forcing', p: [15, 20] },
    { t: 'Breaking the continuum', q: 'Is there a size between the counting numbers and the line?', b: 'pdfs/forcing_a_shani.pdf', s: '4. Independence of the Continuum Hypothesis', p: [26, 30] } ] };
}).call(typeof window !== 'undefined' ? window : globalThis, String.raw);
