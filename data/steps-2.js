/* Intermediate topics. Same shape as steps-1.js. */
(function (r) {
  var S = this.STEPS = this.STEPS || {};
  var PROOF = 'pdfs/book_of_proof_r_hammack.pdf';

  S.calculus = { main: 'pdfs/calculus_balanced_ae533d.pdf', steps: [
    { t: 'How fast, right now?', q: 'Speed needs two moments. How can there be a speed at one?', s: 'How do we measure velocity? The notion of limit', p: [21, 44], was: 2 },
    { t: 'The derivative', q: 'What is left of a curve if you zoom in forever?', s: 'The derivative of a function at a point; The derivative function', p: [45, 70], was: 2 },
    { t: 'Rules that save time', q: 'Why is the derivative of a product not the product of the derivatives?', s: 'Elementary derivative rules; Product and quotient rules', p: [123, 149], was: 2 },
    { t: 'The chain rule', q: 'If one thing drives another and that drives a third, how do the speeds combine?', s: 'The chain rule', p: [156, 166], was: 2 },
    { t: 'Best and worst', q: 'How do you find the top of a hill you cannot see?', s: 'Using derivatives to identify extreme values; Applied optimization', p: [210, 248] },
    { t: 'The fundamental theorem', q: 'Why should area have anything to do with slope?', s: 'The definite integral; The Fundamental Theorem of Calculus', p: [278, 310], was: 2 },
    { t: 'Finding antiderivatives', q: 'Is there a recipe for going backwards?', s: 'Integration by substitution; Integration by parts', p: [335, 358] },
    { t: 'Curves out of polynomials', q: 'How does a calculator know the cosine of anything?', s: 'Taylor polynomials; Taylor series', p: [520, 562] }
  ] };

  S.linalg = { main: 'pdfs/linalg_balanced_6d98c8.pdf', steps: [
    { t: 'Gauss’s method', q: 'How do you solve many equations at once without getting lost?', s: 'Solving Linear Systems: Gauss’s Method', p: [12, 22], was: 2 },
    { t: 'When there are many answers', q: 'What shape is the set of all solutions?', s: 'Describing the Solution Set', p: [23, 44] },
    { t: 'Length and angle', q: 'What does a right angle mean in ten dimensions?', s: 'Linear Geometry: Vectors; Length and Angle Measures', p: [45, 59], was: 2 },
    { t: 'Vector spaces', q: 'What do arrows, polynomials and sounds have in common?', s: 'Definition of Vector Space; Subspaces and Spanning Sets', p: [94, 117], was: 2 },
    { t: 'Independence', q: 'Which of these vectors are pulling their weight?', s: 'Linear Independence', p: [118, 130] },
    { t: 'Basis and dimension', q: 'How many numbers do you need to say where you are?', s: 'Basis and Dimension', p: [131, 153], was: 2 },
    { t: 'Linear maps', q: 'What can a map lose, and what does it have to keep?', s: 'Homomorphisms; Range Space and Null Space', p: [201, 221] },
    { t: 'Matrices', q: 'Why is matrix multiplication so strange?', s: 'Computing Linear Maps; Matrix Multiplication', p: [222, 263], was: 2 },
    { t: 'Undoing, and area', q: 'When can a map be reversed?', s: 'Inverses; Determinants as Size Functions', p: [264, 271], and: [365, 372], was: 2 },
    { t: 'The closest point', q: 'What do you do when there is no solution?', s: 'Projection; Line of Best Fit', p: [285, 310] },
    { t: 'Eigenvectors', q: 'Which directions does a map leave alone?', s: 'Diagonalizability; Eigenvalues and Eigenvectors', p: [417, 433], was: 2 }
  ] };

  S.proofs = { main: PROOF, steps: [
    { t: 'Sets', q: 'How do you talk about a collection precisely?', s: 'Chapter 1: Sets', p: [15, 45] },
    { t: 'Saying exactly what you mean', q: 'What is the opposite of “everybody loves somebody”?', s: 'Chapter 2: Logic', p: [47, 76], was: 2 },
    { t: 'Direct proof', q: 'How do you get from what you know to what you want?', s: 'Chapter 4: Direct Proof', p: [125, 139], was: 2 },
    { t: 'Going in by the back door', q: 'When is it easier to prove something else?', s: 'Chapter 5: Contrapositive Proof', p: [140, 148] },
    { t: 'Suppose not', q: 'How can assuming something false be useful?', s: 'Chapter 6: Proof by Contradiction', p: [149, 156] },
    { t: 'Induction', q: 'How do you prove infinitely many things in one page?', s: 'Chapter 10: Mathematical Induction', p: [192, 210], was: 2 },
    { t: 'Proving something is false', q: 'How many counterexamples do you need?', s: 'Chapter 9: Disproof', p: [184, 191] },
    { t: 'Functions, precisely', q: 'What does it take to pair two sets off perfectly?', s: 'Chapter 12: Functions', p: [235, 253], was: 2 }
  ] };

  S.stats = { main: 'pdfs/openintro_statistics_4e.pdf', steps: [
    { t: 'Describing what you have', q: 'Which “average” should you believe?', s: '2.1 Examining Numerical Data', p: [41, 60] },
    { t: 'Samples wobble', q: 'If you asked a different thousand people, how different would the answer be?', s: '5.1 Point Estimates and Sampling Variability', p: [171, 180] },
    { t: 'Confidence intervals', q: 'What exactly are you 95% sure of?', s: '5.2 Confidence Intervals for a Proportion', p: [181, 188] },
    { t: 'Testing a claim', q: 'How surprised do you have to be?', s: '5.3 Hypothesis Testing for a Proportion', p: [189, 205] },
    { t: 'Averages from small samples', q: 'What do you pay for having little data?', s: '7.1 One-Sample Means with the t-Distribution', p: [251, 262] },
    { t: 'Fitting a line', q: 'What can one measurement tell you about another?', s: '8.2 Least Squares Regression', p: [317, 328] }
  ] };

  S.game = { main: 'pdfs/game_balanced_c8aaf9.pdf', steps: [
    { t: 'Choices that are always better', q: 'Can two sensible people end up somewhere neither wants to be?', s: '2.2 Strict and Weak Dominance', p: [26, 30] },
    { t: 'Nash equilibrium', q: 'When does nobody want to change their mind?', s: '2.6 Nash Equilibrium', p: [41, 47] },
    { t: 'Thinking backwards', q: 'How do you win a game by starting at the end?', s: '3.2 Backward Induction', p: [81, 87] },
    { t: 'Risk', q: 'Why would anyone turn down a fair bet?', s: '5.1–5.2 Money Lotteries; Expected Utility', p: [175, 184] },
    { t: 'Being unpredictable', q: 'How can choosing at random be the smart move?', s: '6.2–6.3 Mixed Strategies', p: [206, 216] },
    { t: 'Threats', q: 'When should you ignore one?', s: '4.1–4.4 Imperfect Information; Subgame-Perfect Equilibrium', p: [121, 139] }
  ] };

  S.enumcomb = { main: 'pdfs/enumcomb_example_4d1a2a.pdf', steps: [
    { t: 'Add, multiply, subtract, divide', q: 'When do you multiply, and when do you add?', s: '2.2–2.4 Counting Principles', p: [20, 25] },
    { t: 'With and without repeats', q: 'How many ways are there to fill a box of doughnuts?', s: '3.4–3.5 Sets and Multisets', p: [47, 52] },
    { t: 'Pascal’s triangle', q: 'Why do the same numbers count choices and expand brackets?', s: '4.1–4.3 Pascal’s Triangle; The Binomial Theorem', p: [61, 69] },
    { t: 'Pigeonholes', q: 'How can something so obvious be so strong?', s: '5.3–5.6 Counting in Two Ways; the Pigeonhole Principle', p: [82, 92] },
    { t: 'Nobody gets their own hat', q: 'How do you count while avoiding several things at once?', s: '2.7 Inclusion–Exclusion', p: [31, 33] },
    { t: 'Recurrences and generating functions', q: 'Can a whole infinite sequence be one object?', s: '6.2 Linear Recurrences; 7.2–7.4 Generating Functions', p: [100, 127] }
  ] };

  S.elemnt = { main: 'pdfs/elemnt_example_48e3fb.pdf', steps: [
    { t: 'Primes', q: 'Do they ever run out?', s: '1.1–1.2 Prime Factorization; The Sequence of Primes', p: [9, 25], was: 2 },
    { t: 'Clock arithmetic', q: 'What survives if you only keep the remainder?', s: '2.1 Congruences Modulo n', p: [29, 35] },
    { t: 'The Chinese remainder theorem', q: 'Can two remainders pin down a number?', s: '2.2 The Chinese Remainder Theorem', p: [36, 38] },
    { t: 'Enormous powers', q: 'How do you find the last digits of a number too big to write?', s: '2.3–2.5 Inverses and Huge Powers; the Structure of (Z/pZ)*', p: [38, 50] },
    { t: 'RSA', q: 'How can you publish the lock and keep the key?', s: '3.3 The RSA Cryptosystem', p: [63, 67] },
    { t: 'Quadratic reciprocity', q: 'Which numbers are squares, on a clock?', s: '4.1–4.2 The Reciprocity Law; Euler’s Criterion', p: [77, 81] }
  ] };

  S.set = { main: 'pdfs/set_balanced_a296b4.pdf', steps: [
    { t: 'The trouble with “all”', q: 'Is there a set of all sets?', s: '1–4 Origins; Berry’s and Russell’s Paradoxes', p: [5, 9] },
    { t: 'Sorting things into classes', q: 'What does “the same” mean?', b: PROOF, s: '11.3–11.4 Equivalence Relations and Partitions', p: [222, 232] },
    { t: 'Counting the infinite', q: 'Are there more fractions than whole numbers?', b: PROOF, s: '14.1–14.2 Equal Cardinalities; Countable and Uncountable Sets', p: [281, 291], was: 2 },
    { t: 'No biggest infinity', q: 'Is there always something larger?', b: PROOF, s: '14.3 Comparing Cardinalities', p: [292, 295] },
    { t: 'Counting past infinity', q: 'What comes after all the whole numbers?', s: '21 Ordinals', p: [36, 38] },
    { t: 'The axiom of choice', q: 'Can you make infinitely many choices without a rule?', s: '35 Choice', p: [72, 82] }
  ] };

  S.algos = { main: 'pdfs/algorithms_j_erickson.pdf', steps: [
    { t: 'Recursion', q: 'How do you solve a problem by assuming you already can?', s: '1.1–1.4 Reductions, Hanoi, Mergesort', p: [39, 47], was: 2 },
    { t: 'Trying everything, carefully', q: 'How do you search without missing or repeating?', s: '2.1–2.3 Backtracking and Subset Sum', p: [89, 97] },
    { t: 'Dynamic programming', q: 'What if you wrote the answers down?', s: '3.1–3.7 Dynamic Programming; Edit Distance', p: [115, 133] },
    { t: 'Being greedy', q: 'When is the short-sighted choice the right one?', s: '4.1–4.3 Storing Files, Scheduling Classes', p: [177, 183] },
    { t: 'Exploring a graph', q: 'In what order do you put on your clothes?', s: '6.2–6.3 Detecting Cycles; Topological Sort', p: [249, 252] },
    { t: 'Shortest paths', q: 'How does a phone find the quickest way home?', s: '8.6 Best-First: Dijkstra’s Algorithm', p: [302, 306] }
  ] };

  S.graph = { main: 'pdfs/graph_balanced_e7a7e8.pdf', steps: [
    { t: 'Degrees', q: 'Why is the number of people who shook an odd number of hands always even?', s: '1.2–1.4 Graphs and Degrees', p: [14, 25] },
    { t: 'Getting around', q: 'Can you cross every bridge exactly once?', s: '2.1–2.4 Paths, Trails, Cycles, Components', p: [31, 39] },
    { t: 'Trees', q: 'What is the least you need to stay connected?', s: '2.7 Acyclic Graphs and Trees', p: [43, 50] },
    { t: 'Cheapest network', q: 'How do you wire up a town for the least money?', s: '3.2–3.5 Spanning Trees and Shortest Paths', p: [53, 66] },
    { t: 'Colouring', q: 'How few exam slots can you get away with?', s: '2.6 Bipartite Graphs; 8.1 Vertex Colouring', p: [41, 43], and: [149, 151] },
    { t: 'Flows', q: 'What is the most a network can carry?', s: '7.1–7.4 Maximum Flow, Minimum Cut', p: [131, 140] }
  ] };

  S.multivar = { main: 'pdfs/multivar_example_446f74.pdf', steps: [
    { t: 'Two ways to multiply arrows', q: 'Why does one give a number and the other an arrow?', s: '2.3–2.4 The Dot Product; The Cross Product', p: [154, 193] },
    { t: 'Slope in two directions', q: 'How do you describe the steepness of a hillside?', s: '4.3–4.4 Partial Derivatives; Tangent Planes', p: [377, 413] },
    { t: 'The gradient', q: 'Which way is up?', s: '4.6 Directional Derivatives and the Gradient', p: [430, 445] },
    { t: 'The best, with strings attached', q: 'What if you cannot go wherever you like?', s: '4.7–4.8 Maxima and Minima; Lagrange Multipliers', p: [446, 478] },
    { t: 'Adding up over a region', q: 'Why is there an extra r?', s: '5.2–5.3 Double Integrals; Polar Coordinates', p: [509, 553] },
    { t: 'Edges and insides', q: 'How can walking around a field tell you its area?', s: '6.4 Green’s Theorem', p: [719, 744] }
  ] };

  S.de = { main: 'pdfs/differential_equations_j_lebl.pdf', steps: [
    { t: 'Separating', q: 'What does it mean to solve for a whole function?', s: '1.3 Separable Equations', p: [33, 39] },
    { t: 'The integrating factor', q: 'What do you multiply by to make it easy?', s: '1.4 Linear Equations', p: [40, 45] },
    { t: 'Springs', q: 'Why do imaginary numbers show up in a swinging door?', s: '2.2 Constant-Coefficient Equations; 2.4 Mechanical Vibrations', p: [84, 103] },
    { t: 'Resonance', q: 'How can a small push break a bridge?', s: '2.6 Forced Oscillations and Resonance', p: [111, 118] },
    { t: 'Several things at once', q: 'What do eigenvectors have to do with motion?', s: '3.4–3.5 The Eigenvalue Method; Vector Fields', p: [140, 151] },
    { t: 'When you cannot solve it', q: 'What can you still say?', s: '8.1–8.2 Linearization; Stability', p: [351, 363] }
  ] };

  S.probth = { main: 'pdfs/countprob_balanced_94d9b1.pdf', steps: [
    { t: 'Densities', q: 'If every exact value has chance zero, how does anything happen?', s: '2.2 Continuous Density Functions', p: [63, 82] },
    { t: 'The useful few', q: 'Why do the same handful of distributions keep turning up?', s: '5.1–5.2 Important Distributions and Densities', p: [191, 232] },
    { t: 'Spread', q: 'How far from average is normal?', s: '6.2 Variance of Discrete Random Variables', p: [265, 275] },
    { t: 'Adding random things', q: 'Why is seven the commonest total on two dice?', s: '7.1–7.2 Sums of Random Variables', p: [293, 312] },
    { t: 'The law of large numbers', q: 'In what sense do things even out?', s: '8.1 The Law of Large Numbers', p: [313, 323] },
    { t: 'The bell curve', q: 'Why does it turn up everywhere?', s: '9.1–9.2 The Central Limit Theorem', p: [333, 363] }
  ] };
}).call(typeof window !== 'undefined' ? window : globalThis, String.raw);
