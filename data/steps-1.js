/* Beginner topics. Each step: t title, q the question it answers, s section of the book,
   p [first, last] page as the reader counts them. The questions about those pages are in ask-1.js.
   was: 2 is only for old saves, from when that step was made of two problems. */
(function (r) {
  var S = this.STEPS = this.STEPS || {};

  S.arith = { main: 'pdfs/openstax_prealgebra.pdf', steps: [
    { t: 'Place value', q: 'How do ten marks manage to write every number there is?', s: 'Introduction to Whole Numbers', p: [15, 31], was: 2 },
    { t: 'Adding and taking away', q: 'Why does borrowing work?', s: 'Add Whole Numbers; Subtract Whole Numbers', p: [32, 62] },
    { t: 'Multiplying and dividing', q: 'What is long multiplication really adding up?', s: 'Multiply Whole Numbers; Divide Whole Numbers', p: [63, 99], was: 2 },
    { t: 'The order things happen in', q: 'Who decided that multiplication goes first?', s: 'Use the Language of Algebra', p: [109, 128], was: 2 },
    { t: 'Below zero', q: 'Why is a negative times a negative positive?', s: 'Integers: adding, subtracting, multiplying', p: [191, 257], was: 2 },
    { t: 'Primes and factors', q: 'What are numbers made of?', s: 'Multiples, Factors and Prime Factorization', p: [157, 180], was: 2 }
  ] };

  S.prealg = { main: 'pdfs/openstax_prealgebra.pdf', steps: [
    { t: 'Fractions are numbers', q: 'Where does a fraction live on the number line?', s: 'Visualize Fractions', p: [281, 304] },
    { t: 'Fraction arithmetic', q: 'Why do you need the same denominator to add, but not to multiply?', s: 'Multiply, Divide, Add and Subtract Fractions', p: [305, 371], was: 2 },
    { t: 'Decimals and percentages', q: 'Why does 20% up then 20% down not bring you back?', s: 'Decimals and Fractions; Understand Percent', p: [453, 541], was: 2 },
    { t: 'Ratio and proportion', q: 'When two things grow together, what stays fixed?', s: 'Solve Proportions and their Applications', p: [578, 595], was: 2 },
    { t: 'The unknown', q: 'What does it mean to solve for something?', s: 'Solving Linear Equations', p: [673, 712], was: 2 },
    { t: 'Drawing an equation', q: 'How can a line be the same thing as a rule?', s: 'Graphs, and the Slope of a Line', p: [963, 1049], was: 2 }
  ] };

  S.elemalg = { main: 'pdfs/elemalg_example_d917a4.pdf', steps: [
    { t: 'Equations with brackets in them', q: 'What are you allowed to do to both sides?', s: '1.3 General Linear Equations', p: [37, 42], was: 2 },
    { t: 'Lines', q: 'How much do you need to know to pin down a line?', s: '2.3–2.4 Slope-Intercept and Point-Slope Form', p: [102, 111] },
    { t: 'Two unknowns at once', q: 'What does it look like when two equations disagree?', s: '4.2–4.3 Substitution and Elimination', p: [139, 150], was: 2 },
    { t: 'Multiplying out, and undoing it', q: 'Why is factoring worth the trouble?', s: '5.5 Multiply Polynomials; 6.3 Trinomials', p: [196, 225], was: 2 },
    { t: 'Quadratics', q: 'Where does the quadratic formula come from?', s: '9.3–9.4 Complete the Square, Quadratic Formula', p: [337, 347], was: 2 },
    { t: 'Functions and powers', q: 'What is $f(x+1)$ asking you to do?', s: '10.1 Function Notation; 10.4 Exponential Functions', p: [386, 409], was: 2 }
  ] };

  S.geobasics = { main: 'pdfs/geobasics_example_d4774d.pdf', steps: [
    { t: 'Parallel lines', q: 'How do you know two lines never meet, without walking along them?', s: '1.4 Parallel Lines', p: [35, 47] },
    { t: 'The angles of a triangle', q: 'Why is it always 180, for every triangle ever drawn?', s: '1.5 Triangles', p: [48, 57], was: 2 },
    { t: 'When are two triangles the same?', q: 'How little can you measure and still be sure?', s: '2.2–2.3 The SAS, ASA and AAS Theorems', p: [72, 86] },
    { t: 'Same shape, different size', q: 'How do you measure a tree without climbing it?', s: '4.2 Similar Triangles', p: [149, 163] },
    { t: 'Pythagoras', q: 'What is so special about a right angle?', s: '4.4 Pythagorean Theorem', p: [169, 185], was: 2 },
    { t: 'Circles', q: 'Why does the same number turn up in the edge and the area?', s: '7.5–7.6 Circumference and Area of a Circle', p: [326, 344] }
  ] };

  S.trig = { main: 'pdfs/trig_example_cd5380.pdf', steps: [
    { t: 'Sine, cosine, tangent', q: 'Why do these ratios depend only on the angle?', s: '1.2 Trigonometric Functions of an Acute Angle', p: [15, 21] },
    { t: 'Finding what you cannot reach', q: 'What does one angle and one length buy you?', s: '1.3 Applications and Solving Right Triangles', p: [22, 31] },
    { t: 'Triangles with no right angle', q: 'What replaces Pythagoras?', s: '2.1–2.2 The Laws of Sines and Cosines', p: [46, 58], was: 2 },
    { t: 'Identities', q: 'How can an equation be true for every angle?', s: '3.1–3.2 Basic Identities; Sum and Difference Formulas', p: [73, 85], was: 2 },
    { t: 'Radians', q: 'Why throw away a perfectly good 360?', s: '4.1–4.2 Radians and Degrees; Arc Length', p: [95, 102] },
    { t: 'Waves', q: 'What do circles have to do with waves?', s: '5.1 Graphing; 6.1 Solving Trigonometric Equations', p: [111, 140], was: 2 }
  ] };

  S.precalc = { main: 'pdfs/precalc_balanced_cfc8fd.pdf', steps: [
    { t: 'Average rate of change', q: 'How fast, on average?', s: '1.3 The Average Rate of Change of a Function', p: [32, 45] },
    { t: 'Joining and undoing', q: 'Can every function be reversed?', s: '1.6–1.7 Composite and Inverse Functions', p: [70, 93], was: 2 },
    { t: 'Moving a graph around', q: 'Why does $x-3$ move a graph to the right?', s: '1.8 Transformations of Functions', p: [94, 109] },
    { t: 'Growing by a fixed percentage', q: 'Why does it look like nothing, then look like everything?', s: '3.1 Exponential Growth and Decay', p: [169, 180] },
    { t: 'Logarithms', q: 'How long until it doubles?', s: '3.4–3.5 What a Logarithm Is; Properties', p: [198, 214], was: 2 },
    { t: 'Where functions break', q: 'What happens near a point where you divide by zero?', s: '5.4–5.5 Rational Functions and their Key Features', p: [293, 316] }
  ] };

  S.countprob = { main: 'pdfs/countprob_balanced_94d9b1.pdf', steps: [
    { t: 'Listing what could happen', q: 'What does “a one in six chance” actually claim?', s: '1.2 Discrete Probability Distributions', p: [26, 48] },
    { t: 'Arrangements', q: 'How many people before two share a birthday?', s: '3.1 Permutations', p: [83, 99], was: 2 },
    { t: 'Choices', q: 'What changes when the order stops mattering?', s: '3.2 Combinations', p: [100, 127], was: 2 },
    { t: 'New information', q: 'You test positive. How worried should you be?', s: '4.1 Discrete Conditional Probability', p: [141, 169] },
    { t: 'A puzzle about doors', q: 'Why did so many clever people get this wrong?', s: '4.1 The Monty Hall problem', p: [144, 147] },
    { t: 'What to expect', q: 'Is this game worth playing?', s: '6.1 Expected Value of Discrete Random Variables', p: [233, 264] }
  ] };
}).call(typeof window !== 'undefined' ? window : globalThis, String.raw);
