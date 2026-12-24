/* Advanced topics. Same shape as steps-1.js. */
(function (r) {
  var S = this.STEPS = this.STEPS || {};
  var JUDSON = 'pdfs/abstract_algebra_t_judson.pdf';

  S.real = { main: 'pdfs/basic_analysis_j_lebl.pdf', steps: [
    { t: 'No gaps', q: 'What do the real numbers have that the fractions lack?', s: '1.1–1.2 Basic Properties; the Set of Real Numbers', p: [23, 35] },
    { t: 'Limits, for real this time', q: 'How close is close enough?', s: '2.1–2.2 Sequences and Limits', p: [51, 72] },
    { t: 'Getting a limit for free', q: 'Can you know that something converges without knowing where to?', s: '2.3–2.4 Bolzano–Weierstrass; Cauchy Sequences', p: [73, 86] },
    { t: 'Continuity', q: 'Why can you not get from below zero to above it without touching zero?', s: '3.2–3.3 Continuous Functions; the Intermediate Value Theorem', p: [122, 137] },
    { t: 'The mean value theorem', q: 'How does local information become global?', s: '4.1–4.2 The Derivative; Mean Value Theorem', p: [155, 170] },
    { t: 'The Riemann integral', q: 'What can go wrong with area?', s: '5.1–5.3 The Riemann Integral; the Fundamental Theorem', p: [181, 206] },
    { t: 'Limits of functions', q: 'When may you swap two limits?', s: '6.1–6.2 Uniform Convergence; Interchange of Limits', p: [227, 245] }
  ] };

  S.complex = { main: 'pdfs/complex_example_a49b7f.pdf', steps: [
    { t: 'Multiplying is turning', q: 'What does it mean to multiply by i?', s: 'Complex Numbers: Algebra and Geometry', p: [11, 20], was: 2 },
    { t: 'Differentiable, but harder', q: 'Why is this so much stricter than ordinary calculus?', s: 'Holomorphicity; the Cauchy–Riemann Equations', p: [35, 42] },
    { t: 'Cauchy’s formula', q: 'How can the edge know everything about the inside?', s: 'Cauchy’s Theorem and Integral Formula', p: [77, 84] },
    { t: 'Series with a hole in the middle', q: 'What does a function look like next to a bad point?', s: 'Taylor and Laurent Series', p: [130, 141] },
    { t: 'Residues', q: 'How do imaginary numbers solve a real integral?', s: 'Classification of Singularities; Residues', p: [148, 156] }
  ] };

  S.measure = { main: 'pdfs/measure_integration_real_analysis_s_axler.pdf', steps: [
    { t: 'Why start again?', q: 'What is wrong with the integral we have?', s: '1B The Riemann Integral Is Not Good Enough', p: [24, 27] },
    { t: 'Outer measure', q: 'How big is a cloud of points?', s: '2A Outer Measure on R', p: [29, 39] },
    { t: 'What can be measured', q: 'Why not measure everything?', s: '2B–2C Measurable Spaces; Measures', p: [40, 61] },
    { t: 'Lebesgue measure', q: 'Can a set be enormous and weigh nothing?', s: '2D Lebesgue Measure', p: [62, 76] },
    { t: 'A better integral', q: 'When may you take the limit inside?', s: '3A–3B Integration; Limits of Integrals', p: [89, 115] }
  ] };

  S.group = { main: JUDSON, steps: [
    { t: 'Symmetries', q: 'How many ways can you pick something up and put it back?', s: '3.1–3.2 Symmetries; Definitions and Examples', p: [52, 60] },
    { t: 'Subgroups and cycles', q: 'What can a single element build?', s: '3.3, 4.1 Subgroups; Cyclic Subgroups', p: [61, 79] },
    { t: 'Permutations', q: 'How long until the shuffle repeats?', s: '5.1–5.2 Permutation and Dihedral Groups', p: [100, 110] },
    { t: 'Lagrange', q: 'Why does size alone rule so much out?', s: '6.1–6.2 Cosets; Lagrange’s Theorem', p: [123, 126] },
    { t: 'Collapsing a group', q: 'What is left when you ignore a detail?', s: '10.1, 11.1–11.2 Factor Groups; the Isomorphism Theorems', p: [196, 213] },
    { t: 'Counting with symmetry', q: 'How many different necklaces are there?', s: '14.1–14.3 Group Actions; Burnside’s Theorem', p: [252, 261] }
  ] };

  S.ring = { main: JUDSON, steps: [
    { t: 'Rings', q: 'Where can two nonzero things multiply to zero?', s: '16.1–16.2 Rings; Integral Domains and Fields', p: [289, 293] },
    { t: 'Ideals', q: 'What is the right thing to divide a ring by?', s: '16.3–16.4 Homomorphisms and Ideals', p: [294, 298] },
    { t: 'Polynomials as numbers', q: 'What is a prime polynomial?', s: '17.1–17.3 Polynomial Rings; Irreducible Polynomials', p: [318, 328] },
    { t: 'When factoring fails', q: 'Is unique factorisation something you can take for granted?', s: '18.1–18.2 Factorization in Integral Domains', p: [341, 350] },
    { t: 'Making a bigger field', q: 'How do you add a missing root?', s: '21.1 Extension Fields', p: [395, 402] }
  ] };

  S.galois = { main: 'pdfs/galois_balanced_abdcfb.pdf', steps: [
    { t: 'Numbers that cannot be told apart', q: 'Can algebra tell √2 from −√2?', s: 'Overview of Galois Theory', p: [4, 13] },
    { t: 'Unbreakable polynomials', q: 'How can you be sure it does not factor?', s: 'Factorizing and Irreducible Polynomials', p: [43, 48] },
    { t: 'Degree', q: 'How much bigger did the field get?', s: 'The Degree of an Extension', p: [66, 75] },
    { t: 'Ruler and compass', q: 'Why can nobody double the cube?', s: 'Ruler and Compass Constructions', p: [76, 82] },
    { t: 'The Galois group', q: 'What are the symmetries of an equation?', s: 'Splitting Fields; the Galois Group', p: [84, 96] },
    { t: 'The correspondence, and the quintic', q: 'So why is there no formula?', s: 'The Fundamental Theorem; Solvability by Radicals', p: [114, 143], was: 2 }
  ] };

  S.pointset = { main: 'pdfs/general_topology_p_clark.pdf', steps: [
    { t: 'Distance, loosely', q: 'What is a circle if you can only walk along streets?', s: '2.1–2.2 Metric Geometry; Metric Topology', p: [29, 38] },
    { t: 'Throwing the ruler away', q: 'What is the least you need in order to talk about nearness?', s: '3.1–3.2 Topological Spaces; a Bestiary', p: [99, 103] },
    { t: 'Continuity without epsilon', q: 'What does continuous really mean?', s: '2.4 Continuity; 3.3 Alternative Characterizations', p: [40, 42] },
    { t: 'Compactness', q: 'When does an infinite set behave like a finite one?', s: '3.11 Compactness', p: [130, 135] },
    { t: 'Connectedness', q: 'How do you prove that a line is not a plane?', s: '3.12 Connectedness', p: [136, 139] },
    { t: 'Gluing', q: 'How do you make a circle out of a line?', s: '3.7, 3.9 Product and Quotient Topologies', p: [113, 125] }
  ] };

  S.diffgeo = { main: 'pdfs/differential_geometry_elastic_curves_pinkall_gross.pdf', steps: [
    { t: 'Curves and their length', q: 'How long is a coiled spring?', s: '1.1–1.2 Curves; Length and Arclength', p: [13, 18] },
    { t: 'Curvature', q: 'How do you put a number on a bend?', s: '3.1–3.2 Plane Curves; Area', p: [38, 44] },
    { t: 'Surfaces', q: 'What does a surface look like up close?', s: '6.1–6.2 Surfaces; Tangent Spaces', p: [94, 100] },
    { t: 'Curvature of a surface', q: 'In how many ways can a surface bend at once?', s: '8.1–8.2 Unit Normal; Curvature of a Surface', p: [122, 129] },
    { t: 'The remarkable theorem', q: 'Could an ant tell that its world is curved?', s: '9.2–9.3 Gauss and Codazzi; Theorema Egregium', p: [139, 142] },
    { t: 'Gauss–Bonnet', q: 'What do all the bends add up to?', s: '10.1–10.2 Curves on Surfaces; Gauss–Bonnet', p: [143, 149] }
  ] };

  S.fourier = { main: 'pdfs/fourier_balanced_f73ce6.pdf', steps: [
    { t: 'Fourier series', q: 'Can smooth waves add up to a jump?', s: '1.1 Fourier Series', p: [5, 6] },
    { t: 'The Fourier transform', q: 'What if it never repeats?', s: '1.2 The Fourier Transform', p: [7, 8] },
    { t: 'Poisson summation', q: 'How can two different infinite sums be equal?', s: '2.1 The Poisson Summation Formula', p: [9, 11] },
    { t: 'Distributions', q: 'What is the derivative of a jump?', s: '3.1–3.4 Distributions and their Derivatives', p: [23, 32] },
    { t: 'The finite version', q: 'What does your phone actually compute?', s: '5.1–5.3 The Finite Fourier Transform', p: [65, 68] }
  ] };

  S.pde = { main: 'pdfs/pde_v_ivrii.pdf', steps: [
    { t: 'Telling them apart', q: 'Why do heat and sound behave so differently?', s: 'Introduction; Classification of Equations', p: [11, 24] },
    { t: 'Carried along', q: 'What does the simplest one do?', s: '2.1 First Order PDEs', p: [37, 42] },
    { t: 'Waves', q: 'How does a plucked string decide what to do?', s: '2.3–2.5 The Wave Equation; D’Alembert’s Formula', p: [55, 72] },
    { t: 'Heat', q: 'Why does heat forget?', s: '3.1–3.2 The Heat Equation', p: [109, 123] },
    { t: 'Separating variables', q: 'How do you split a problem into notes?', s: '4.1–4.2 Separation of Variables; Eigenvalue Problems', p: [137, 148] }
  ] };

  S.logic = { main: 'pdfs/logic_example_afb3e7.pdf', steps: [
    { t: 'A language', q: 'Can everything in mathematics be written in one alphabet?', s: '1.3–1.4 Languages; Terms and Formulas', p: [10, 15] },
    { t: 'Truth, somewhere', q: 'True where?', s: '1.7–1.8 Structures; Truth in a Structure', p: [21, 28] },
    { t: 'Deductions', q: 'What would a proof look like to a machine?', s: '2.2–2.5 Deductions, Axioms, Soundness', p: [35, 45] },
    { t: 'Completeness', q: 'Is every truth that holds everywhere also provable?', s: '3.2 Completeness', p: [58, 66] },
    { t: 'Compactness', q: 'What do the numbers look like from outside?', s: '3.3 Compactness', p: [67, 71] },
    { t: 'Incompleteness', q: 'What can never be settled?', s: '4.1–4.4 Introduction to Incompleteness', p: [80, 85] }
  ] };

  S.numerical = { main: 'pdfs/tea_time_numerical_analysis_brin.pdf', steps: [
    { t: 'Losing digits', q: 'How can correct algebra give a wrong answer?', s: '1.1 Accuracy', p: [13, 21] },
    { t: 'Bisection', q: 'How do you find a root with only yes-or-no questions?', s: '2.1 Bisection', p: [53, 61] },
    { t: 'Newton’s method', q: 'How do you double the correct digits every time?', s: '2.4 Newton’s Method', p: [81, 89] },
    { t: 'Joining the dots', q: 'What passes through all of these?', s: '3.2 Lagrange Polynomials', p: [124, 134] },
    { t: 'Areas by sampling', q: 'How few points can you get away with?', s: '4.4 Composite Integration', p: [180, 185] },
    { t: 'Stepping through time', q: 'How do you follow an equation you cannot solve?', s: '6.2–6.3 Taylor Methods; Runge–Kutta', p: [221, 236] }
  ] };

  S.markov = { main: 'pdfs/markov_chains_mixing_times_levin_peres.pdf', steps: [
    { t: 'No memory', q: 'What if only the present matters?', s: 'Chapter 1: Finite Markov Chains', p: [18, 24] },
    { t: 'Where it settles', q: 'Does it matter where you started?', s: 'Chapter 1: Stationary Distributions', p: [25, 36] },
    { t: 'The gambler', q: 'What are your chances against the house?', s: 'Chapter 2: Classical Markov Chains', p: [37, 53] },
    { t: 'Building one to order', q: 'How do you sample from something you cannot list?', s: 'Chapter 3: Metropolis and Glauber Chains', p: [54, 62] },
    { t: 'How long is long enough?', q: 'How many shuffles until the cards are random?', s: 'Chapter 4: Introduction to Mixing', p: [63, 75] },
    { t: 'Coupling', q: 'How does running two copies help you with one?', s: 'Chapter 5: Coupling', p: [76, 90] }
  ] };

  S.crypto = { main: 'pdfs/crypto_balanced_b78712.pdf', steps: [
    { t: 'The perfect cipher', q: 'If it cannot be broken, why does nobody use it?', s: '2.1 Shannon Ciphers and Perfect Security', p: [20, 28] },
    { t: 'Hiding patterns', q: 'Is it enough that each block looks random?', s: '5.1–5.4 Security against Chosen Plaintext Attack', p: [193, 216] },
    { t: 'Tamper-proofing', q: 'How do you know nobody changed it on the way?', s: '6.1 Definition of a Message Authentication Code', p: [231, 235] },
    { t: 'Hashes', q: 'How big must a fingerprint be?', s: '8.1–8.4 Collision Resistant Hashing; Birthday Attacks', p: [306, 314] },
    { t: 'Agreeing on a secret in public', q: 'How can two strangers share a key while everyone listens?', s: '10.4–10.5 Diffie–Hellman; Discrete Logarithms', p: [422, 429] },
    { t: 'Signatures', q: 'What makes a signature impossible to copy?', s: '13.1–13.4 Digital Signatures', p: [544, 559] }
  ] };
  S.contopt = { main: 'pdfs/linear_programming_c_griffin.pdf', steps: [
    { t: 'The best you can do', q: 'How do you know you are at the top, without checking everywhere else?', s: '1.1–1.3 Introduction to Optimization', p: [11, 22] },
    { t: 'Corners', q: 'Why is the best answer to a problem with straight sides always at a corner?', s: '2.1–2.6 Simple Linear Programming Problems', p: [23, 35] },
    { t: 'No false summits', q: 'When is a small improvement search guaranteed to find the real best?', s: '4.1–4.6 Convex Sets and Functions', p: [61, 72] },
    { t: 'Walking the edges', q: 'There can be more corners than atoms. Which ones do you visit?', s: '5.1–5.4 The Simplex Method', p: [79, 91] },
    { t: 'Proof of impossibility', q: 'How do you convince somebody that a problem has no solution at all?', s: '8.2–8.3 Farkas’ Lemma; the Karush–Kuhn–Tucker Conditions', p: [131, 141] },
    { t: 'The other side of the problem', q: 'What would somebody pay for one more unit of what is holding you back?', s: '9.1–9.5 Duality', p: [147, 162] } ] };

  S.info = { main: 'pdfs/information_theory_d_mackay.pdf', steps: [
    { t: 'How surprised are you?', q: 'Can surprise be measured?', s: '2.4–2.5 Definition of Entropy; Decomposability', p: [44, 46] },
    { t: 'What usually happens', q: 'Why can a long message be squeezed at all?', s: '4.1–4.4 The Source Coding Theorem', p: [79, 92] },
    { t: 'Short names for common things', q: 'How short can the names get before they run into each other?', s: '5.1–5.5 Symbol Codes', p: [103, 113] },
    { t: 'What one thing says about another', q: 'If you see the reply, how much do you know about the question?', s: '8.1–8.3 Dependent Random Variables', p: [150, 153] },
    { t: 'A bad telephone', q: 'How much can you get through a line that loses things?', s: '9.1–9.6 Communication over a Noisy Channel', p: [158, 164] },
    { t: 'Shannon’s promise', q: 'Must a clearer message always be a slower one?', s: '10.1–10.4 The Noisy-Channel Coding Theorem', p: [174, 181] } ] };

  S.comput = { main: 'pdfs/models_of_computation_erickson.pdf', steps: [
    { t: 'A machine with almost no memory', q: 'What can you decide if you may only remember a few things?', s: 'Lecture 3, Finite-State Machines', p: [36, 45] },
    { t: 'What it can never do', q: 'How do you prove that no machine of this kind will work, however large?', s: 'Lecture 3, Fooling Sets', p: [49, 53] },
    { t: 'Turing’s machine', q: 'What is the least you must add to be able to compute anything at all?', s: 'Lecture 6, Turing Machines', p: [102, 115] },
    { t: 'The question no program can answer', q: 'Can a program tell whether another program will ever stop?', s: 'Lecture 7, Undecidability', p: [122, 134], was: 2 },
    { t: 'Easy to check', q: 'Is finding an answer harder than recognising one?', s: '12.1–12.3 A Game You Can’t Win; P versus NP; NP-hard, NP-easy, NP-complete', p: [397, 402], b: 'pdfs/algorithms_j_erickson.pdf' },
    { t: 'Same difficulty, different clothes', q: 'How can a puzzle about maps be the same puzzle as one about logic?', s: '12.5–12.9 Reductions; Maximum Independent Set; Vertex Cover', p: [403, 412], b: 'pdfs/algorithms_j_erickson.pdf' } ] };

  S.noneuclid = { main: 'pdfs/geometry_cosmic_topology_m_hitchman.pdf', steps: [
    { t: 'A mirror that is round', q: 'What does a reflection look like if the mirror is a circle?', s: '3.2 Inversion', p: [48, 58] },
    { t: 'The maps that bend but do not tear', q: 'Which moves keep circles and angles intact?', s: '3.4 Möbius Transformations', p: [62, 69] },
    { t: 'A world inside a disk', q: 'What if there were many parallels through one point?', s: '5.1–5.2 The Poincaré Disk Model; Figures of Hyperbolic Geometry', p: [91, 100] },
    { t: 'The rim is infinitely far away', q: 'How long is a step, near the edge of the world?', s: '5.3 Measurement in Hyperbolic Geometry', p: [101, 109] },
    { t: 'Size from angles', q: 'Why can you not make a scale model here?', s: '5.4 Area and Triangle Trigonometry', p: [110, 123] },
    { t: 'The other way to break the rule', q: 'What if there were no parallels at all?', s: '6.3–6.4 Measurement in Elliptic Geometry; Revisiting Euclid’s Postulates', p: [142, 154] } ] };

  S.dyn = { main: 'pdfs/dynamical_systems_s_sternberg.pdf', steps: [
    { t: 'Do it again, and again', q: 'Press the same button on a calculator forever. Where do you end up?', s: '1.1–1.5 Iterations and Fixed Points', p: [5, 24] },
    { t: 'One dial', q: 'What does a population do when it feeds on what limits it?', s: '2.1 The Logistic Family', p: [25, 34] },
    { t: 'The first split', q: 'What happens at the moment a steady state stops being steady?', s: '2.2 Local Bifurcations', p: [35, 42] },
    { t: 'Period three', q: 'Why does one small cycle force every other one to exist?', s: '2.5 Period 3 Implies All Periods', p: [48, 51] },
    { t: 'The same chaos in disguise', q: 'How do you show that two systems are really one?', s: '3.1–3.5 Conjugacy; Chaos', p: [59, 72] },
    { t: 'Pictures that contain themselves', q: 'How can two simple rules draw something infinitely detailed?', s: '5.3, 6.1–6.2 The Contraction Theorem; Hutchinson’s Theorem', p: [110, 122] } ] };

  S.rep = { main: 'pdfs/representation_theory_p_etingof.pdf', steps: [
    { t: 'Groups as matrices', q: 'What do you learn about a group by watching it push things around?', s: '1.1–1.3 Basic Notions', p: [5, 10] },
    { t: 'Everything comes apart', q: 'When can you always split off the piece you understand?', s: '3.1 Maschke’s Theorem', p: [33, 34] },
    { t: 'One number per symmetry', q: 'How can the trace of a matrix remember a whole representation?', s: '3.2–3.5 Characters; Orthogonality', p: [34, 38] },
    { t: 'The table', q: 'How much of a group fits in one small square of numbers?', s: '3.8–3.9 Character Tables; Tensor Products', p: [40, 43] },
    { t: 'Facts you could not see before', q: 'What can representations prove about groups that groups cannot prove easily themselves?', s: '4.3–4.5 Algebraic Integers; Frobenius Divisibility; Burnside’s Theorem', p: [49, 54] },
    { t: 'From a part to the whole', q: 'If you know a small piece of the symmetry, can you build the rest?', s: '4.8–4.10 Induced Representations; Frobenius Reciprocity', p: [54, 57] } ] };

  S.commalg = { main: 'pdfs/commutative_algebra_a_gathmann.pdf', steps: [
    { t: 'Ideals are shapes', q: 'What does a set of polynomials look like?', s: 'Chapter 1, Ideals', p: [9, 17] },
    { t: 'Prime and maximal', q: 'Which ideals behave like points?', s: 'Chapter 2, Prime and Maximal Ideals', p: [18, 25] },
    { t: 'Vector spaces without division', q: 'What survives of linear algebra when you cannot divide?', s: 'Chapter 3, Modules', p: [26, 34] },
    { t: 'Zooming in', q: 'How do you look at one point of a shape and ignore the rest?', s: 'Chapter 6, Localization', p: [51, 60] },
    { t: 'Nothing goes on forever', q: 'What stops a chain of ideals from growing without end?', s: 'Chapter 7, Chain Conditions', p: [61, 68] },
    { t: 'Leaning on a line', q: 'How do you see any shape as a finite cover of something flat?', s: 'Chapters 9–10, Integral Ring Extensions; Noether Normalization and the Nullstellensatz', p: [79, 94] } ] };

  S.func = { main: 'pdfs/measure_integration_real_analysis_s_axler.pdf', steps: [
    { t: 'Functions as points', q: 'How far apart are two functions?', s: '6C Normed Vector Spaces', p: [178, 187] },
    { t: 'Measuring a function with one number', q: 'Which measurements can you trust not to explode?', s: '6D Linear Functionals', p: [187, 196] },
    { t: 'What completeness buys', q: 'Why does having no gaps force good behaviour everywhere at once?', s: '6E Consequences of Baire’s Theorem', p: [199, 205] },
    { t: 'The nearest point', q: 'What is the best approximation, and how do you know that it is best?', s: '8A–8B Inner Product Spaces; Orthogonality', p: [227, 249] },
    { t: 'Infinitely many axes', q: 'What replaces coordinates when there is no last one?', s: '8C Orthonormal Bases', p: [252, 268] },
    { t: 'Eigenvalues are not enough', q: 'What takes the place of eigenvalues in infinitely many dimensions?', s: '10B Spectrum', p: [309, 320] },
    { t: 'Matrices again, at last', q: 'Which operators still behave like the ones you know?', s: '10D Spectral Theorem for Compact Operators', p: [341, 351] } ] };

  S.manifold = { main: 'pdfs/smooth_manifolds_c_gorodski.pdf', steps: [
    { t: 'Flat, if you stand close enough', q: 'What is a curved space, if there is nothing around it?', s: '1.1–1.2 Submanifolds of Euclidean Spaces; Abstract Smooth Manifolds', p: [9, 14] },
    { t: 'Directions you can leave in', q: 'What is an arrow, if the space it lives in is not flat?', s: '1.3 Tangent Space', p: [15, 19] },
    { t: 'Curves that almost cross', q: 'When does a smooth map draw a proper copy, and when only a tangle?', s: '1.4 Submanifolds of Smooth Manifolds', p: [20, 25] },
    { t: 'Arrows everywhere', q: 'Does it matter in which order you follow two winds?', s: '1.6–1.7 Vector Fields; Distributions and Foliations', p: [29, 42] },
    { t: 'Things to integrate', q: 'What exactly is dx?', s: '2.1–2.3 Multilinear Algebra; Tensor Bundles; the Exterior Derivative', p: [51, 62] },
    { t: 'One theorem for all of them', q: 'What do the big theorems of calculus have in common?', s: '4.1–4.3 Orientation; Stokes’ Theorem; de Rham Cohomology', p: [99, 110] } ] };

  S.algnt = { main: 'pdfs/algebraic_number_theory_j_s_milne.pdf', steps: [
    { t: 'When factoring breaks', q: 'What if a number were a product of primes in two different ways?', s: 'Introduction', p: [9, 14] },
    { t: 'The right whole numbers', q: 'In a bigger number system, which numbers deserve to be called whole?', s: 'Chapter 2, Rings of Integers', p: [27, 39] },
    { t: 'Ideals to the rescue', q: 'How do you repair unique factorisation?', s: 'Chapter 3, Dedekind Domains; Unique Factorization', p: [48, 57] },
    { t: 'How primes split', q: 'What happens to an ordinary prime in a larger world?', s: 'Chapter 3, Factorization in Extensions', p: [61, 68] },
    { t: 'How badly it breaks', q: 'Can you measure how far a number system is from factoring properly?', s: 'Chapter 4, The Finiteness of the Class Number', p: [70, 83] },
    { t: 'The numbers that divide one', q: 'How many ways can a whole number have a whole inverse?', s: 'Chapter 5, The Unit Theorem', p: [87, 96] } ] };
}).call(typeof window !== 'undefined' ? window : globalThis, String.raw);
