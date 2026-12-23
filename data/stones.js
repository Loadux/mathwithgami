/* The whole map. Edit this file to change a topic, what it needs, or where it sits.
   level: 1 beginner, 2 intermediate, 3 advanced, 4 graduate (kept folded away until somebody opens it).
   x,y: position on a 1320 x 850 map.
   needs: every stone listed must be learned first. */
var LEVELS = {
  1: { name: 'Beginner',     line: 'Counting to the doorstep of calculus.' },
  2: { name: 'Intermediate', line: 'Calculus, structure and chance, and how to prove things.' },
  3: { name: 'Advanced',     line: 'The ideas everything later is built from. After these you can read on your own.' },
  4: { name: 'Graduate',     line: 'Where the advanced stones lead. Nobody needs these to be finished here.' }
};

/* x, y place a stone on the wide map. v is its column and row on the tall one, for narrow screens.
   On both, a stone comes after everything it needs. */
var STONES = [
  // ---------------------------------------------------------------- beginner
  { id:'arith', slug:'arithmetic', name:'Arithmetic', level:1, x:90, y:190, v:[1,0], needs:[],
    idea:'Whole numbers, the four operations, and why the rules you were given actually work.' },
  { id:'prealg', slug:'pre-algebra', name:'Pre-Algebra', level:1, x:90, y:320, v:[1,1], needs:['arith'],
    idea:'Fractions, percentages and ratios, then the first time a letter stands in for a number.' },
  { id:'elemalg', slug:'school-algebra', name:'School Algebra', level:1, x:245, y:415, v:[0,2], needs:['prealg'],
    idea:'Finding an unknown number by doing the same thing to both sides, and drawing what an equation says.' },
  { id:'geobasics', slug:'school-geometry', name:'School Geometry', level:1, x:245, y:165, v:[1,2], needs:['prealg'],
    idea:'Angles, triangles and circles, and the first time you prove something instead of measuring it.' },
  { id:'countprob', slug:'basic-probability', name:'Basic Probability', level:1, x:400, y:600, v:[0,4], needs:['elemalg'],
    idea:'Counting the ways things can happen, and using that to reason about chance.' },
  { id:'trig', slug:'trigonometry', name:'Trigonometry', level:1, x:245, y:290, v:[1,3], needs:['geobasics','elemalg'],
    idea:'Turning angles into numbers, first in triangles and then around a circle.' },
  { id:'precalc', slug:'precalculus', name:'Precalculus', level:1, x:400, y:290, v:[2,4], needs:['trig'],
    idea:'Functions: how they bend, grow, undo each other and break. The last thing before calculus.' },

  // ------------------------------------------------------------ intermediate
  { id:'calculus', slug:'calculus', name:'Calculus', level:2, x:570, y:420, v:[2,7], needs:['precalc'],
    idea:'Two questions, how fast and how much, that turn out to be the same question asked backwards.' },
  { id:'linalg', slug:'linear-algebra', name:'Linear Algebra', level:2, x:570, y:290, v:[2,8], needs:['precalc'],
    idea:'Straight things in any number of dimensions. The most used mathematics on this map.' },
  { id:'proofs', slug:'reading-and-writing-proofs', name:'Reading & Writing Proofs', level:2, x:570, y:150, v:[1,6], needs:['precalc'],
    idea:'How to be certain. What a proof is, the handful of ways to build one, and how to read other people’s.' },
  { id:'stats', slug:'statistics', name:'Statistics', level:2, x:570, y:710, v:[1,5], needs:['countprob'],
    idea:'What a small sample is allowed to tell you about everything you did not measure.' },
  { id:'game', slug:'game-theory', name:'Game Theory', level:2, x:570, y:795, v:[0,5], needs:['countprob'],
    idea:'What to do when the best choice depends on what somebody else is about to choose.' },
  { id:'enumcomb', slug:'enumerative-combinatorics', name:'Enumerative Combinatorics', level:2, x:570, y:540, v:[0,6], needs:['countprob'],
    idea:'Counting without counting: how many there are, when listing them would take forever.' },
  { id:'elemnt', slug:'elementary-number-theory', name:'Elementary Number Theory', level:2, x:735, y:60, v:[0,9], needs:['proofs'],
    idea:'Primes, remainders and the surprising amount of structure hiding in whole numbers.' },
  { id:'set', slug:'set-theory', name:'Set Theory', level:2, x:735, y:145, v:[0,8], needs:['proofs'],
    idea:'What mathematics is made of, and why some infinities are bigger than others.' },
  { id:'algos', slug:'algorithms', name:'Algorithms', level:2, x:735, y:230, v:[0,7], needs:['proofs'],
    idea:'Recipes a machine can follow, with a proof that they work and a count of how long they take.' },
  { id:'graph', slug:'graph-theory', name:'Graph Theory', level:2, x:735, y:315, v:[1,7], needs:['proofs'],
    idea:'Dots and lines. Enough to describe a friendship, a road network or a timetable.' },
  { id:'multivar', slug:'multivariable-calculus', name:'Multivariable Calculus', level:2, x:735, y:405, v:[1,9], needs:['calculus','linalg'],
    idea:'Calculus where things move in more than one direction at once.' },
  { id:'de', slug:'differential-equations', name:'Differential Equations', level:2, x:735, y:500, v:[2,9], needs:['calculus','linalg'],
    idea:'You know how something changes. Work out what it does.' },
  { id:'probth', slug:'probability-theory', name:'Probability Theory', level:2, x:735, y:625, v:[1,8], needs:['countprob','calculus'],
    idea:'Chance with calculus: densities, averages, and why the bell curve turns up everywhere.' },

  // ---------------------------------------------------------------- advanced
  { id:'group', slug:'group-theory', name:'Group Theory', level:3, x:900, y:55, v:[1,14], needs:['proofs','linalg'],
    idea:'Symmetry, studied for its own sake.' },
  { id:'logic', slug:'mathematical-logic', name:'Mathematical Logic', level:3, x:900, y:137, v:[1,16], needs:['set'],
    idea:'Mathematics turned on itself: what can be said, what can be proved, and the gap between them.' },
  { id:'crypto', slug:'cryptography', name:'Cryptography', level:3, x:900, y:219, v:[0,10], needs:['elemnt','algos','countprob'],
    idea:'Keeping a secret on a wire that everybody can read, and proving that you kept it.' },
  { id:'real', slug:'real-analysis', name:'Real Analysis', level:3, x:900, y:383, v:[1,11], needs:['calculus','proofs'],
    idea:'Calculus again, with every “obviously” replaced by a reason.' },
  { id:'pde', slug:'partial-differential-equations', name:'PDEs', level:3, x:900, y:547, v:[0,11], needs:['multivar','de'],
    idea:'Heat, waves and everything else that changes in space and time together.' },
  { id:'numerical', slug:'numerical-analysis', name:'Numerical Analysis', level:3, x:900, y:629, v:[2,10], needs:['linalg','de'],
    idea:'Getting a trustworthy answer out of a machine that can only do arithmetic.' },
  { id:'markov', slug:'markov-chains', name:'Markov Chains', level:3, x:900, y:711, v:[0,12], needs:['probth','linalg'],
    idea:'Random processes with no memory, and where they settle down.' },
  { id:'ring', slug:'rings-and-fields', name:'Rings & Fields', level:3, x:1065, y:55, v:[1,15], needs:['group','elemnt'],
    idea:'Places where you can add and multiply, and what goes wrong when you try to divide.' },
  { id:'pointset', slug:'point-set-topology', name:'Point-Set Topology', level:3, x:1065, y:301, v:[1,13], needs:['real','set'],
    idea:'What “near” means when there is no ruler.' },
  { id:'measure', slug:'measure-theory', name:'Measure Theory', level:3, x:1065, y:383, v:[0,14], needs:['real'],
    idea:'Assigning a size to sets too strange for a ruler, and a better integral as the reward.' },
  { id:'complex', slug:'complex-analysis', name:'Complex Analysis', level:3, x:1065, y:465, v:[2,13], needs:['multivar','real'],
    idea:'Calculus with complex numbers, where being smooth once means being smooth forever.' },
  { id:'fourier', slug:'fourier-analysis', name:'Fourier Analysis', level:3, x:1065, y:547, v:[2,12], needs:['real','de'],
    idea:'Every signal is a stack of pure waves. How to take one apart and put it back.' },
  { id:'galois', slug:'galois-theory', name:'Galois Theory', level:3, x:1230, y:55, v:[2,16], needs:['ring'],
    idea:'Why there is no formula for the quintic, told through the symmetries of its solutions.' },
  { id:'diffgeo', slug:'differential-geometry', name:'Differential Geometry', level:3, x:1230, y:465, v:[1,12], needs:['multivar','linalg','real'],
    idea:'Curves and surfaces, and which facts about them a creature living inside could discover.' },
  { id:'contopt', slug:'optimization', name:'Optimization', level:3, x:900, y:465, v:[2,11], needs:['linalg','multivar'],
    idea:'Finding the best of everything allowed, and proving that nothing better was missed.' },
  { id:'info', slug:'information-theory', name:'Information Theory', level:3, x:900, y:793, v:[2,15], needs:['probth'],
    idea:'How much a message really says, and how to get it through a bad line in one piece.' },
  { id:'comput', slug:'computability-and-complexity', name:'Computability & Complexity', level:3, x:1065, y:219, v:[1,17], needs:['algos','logic'],
    idea:'Questions no program can ever answer, and questions that only take longer than the universe has.' },
  { id:'noneuclid', slug:'non-euclidean-geometry', name:'Non-Euclidean Geometry', level:3, x:900, y:301, v:[1,10], needs:['geobasics','proofs'],
    idea:'Change one rule about parallel lines and get a whole new world, just as solid as the old one.' },
  { id:'dyn', slug:'dynamical-systems', name:'Dynamical Systems', level:3, x:1065, y:629, v:[0,13], needs:['de','real'],
    idea:'Simple rules, repeated. Some settle down, some go round, and some turn to chaos.' },
  { id:'rep', slug:'representation-theory', name:'Representation Theory', level:3, x:1065, y:137, v:[0,16], needs:['group','linalg'],
    idea:'Turning symmetries into matrices, so that they can be added up and measured.' },
  { id:'commalg', slug:'commutative-algebra', name:'Commutative Algebra', level:3, x:1230, y:219, v:[0,17], needs:['ring'],
    idea:'What rings know about shapes: ideals that behave like points, and how to zoom in on one.' },
  { id:'func', slug:'functional-analysis', name:'Functional Analysis', level:3, x:1230, y:330, v:[0,15], needs:['measure','pointset','linalg'],
    idea:'Linear algebra where every vector is a function and there are infinitely many directions.' },
  { id:'manifold', slug:'smooth-manifolds', name:'Manifolds', level:3, x:1230, y:547, v:[2,14], needs:['diffgeo','pointset'],
    idea:'Curved spaces with nothing around them, and calculus that works on all of them.' },
  { id:'algnt', slug:'algebraic-number-theory', name:'Algebraic Number Theory', level:3, x:1230, y:137, v:[2,17], needs:['galois'],
    idea:'What happens to primes when you let more numbers in, and how to mend factoring when it breaks.' },

  // ---------------------------------------------------------------- graduate: a small map of its own, under the big one
  { id:'algtop', slug:'algebraic-topology', name:'Algebraic Topology', level:4, x:230, y:128, v:[0,0], needs:['pointset','group'],
    idea:'Holes, counted with algebra.' },
  { id:'lie', slug:'lie-groups', name:'Lie Groups', level:4, x:445, y:128, v:[1,0], needs:['manifold','group'],
    idea:'Symmetry that moves smoothly, like turning a ball, and the small flat thing that describes all of it.' },
  { id:'alggeo', slug:'algebraic-geometry', name:'Algebraic Geometry', level:4, x:660, y:128, v:[0,1], needs:['commalg','pointset'],
    idea:'Shapes made of equations, studied through the functions that live on them.' },
  { id:'ant', slug:'analytic-number-theory', name:'Analytic Number Theory', level:4, x:875, y:128, v:[1,1], needs:['complex','elemnt'],
    idea:'Using smooth functions to find out about primes, which are not smooth at all.' },
  { id:'brownian', slug:'brownian-motion', name:'Brownian Motion', level:4, x:1090, y:128, v:[0,2], needs:['measure','markov'],
    idea:'The path of a speck of dust: a random walk whose steps have shrunk to nothing.' },
  { id:'stoch', slug:'stochastic-calculus', name:'Stochastic Calculus', level:4, x:1090, y:288, v:[0,3], needs:['brownian'],
    idea:'Fair games, best guesses, and a chain rule for paths too rough to have a slope.' },
  { id:'riem', slug:'riemannian-geometry', name:'Riemannian Geometry', level:4, x:445, y:288, v:[1,2], needs:['manifold'],
    idea:'Curved space with a ruler at every point: straight lines, distance and curvature, measured from inside.' },
  { id:'sobolev', slug:'modern-pdes', name:'Modern PDEs', level:4, x:445, y:448, v:[0,5], needs:['pde','func'],
    idea:'Prove that a solution exists first, and find out how smooth it is afterwards.' },
  { id:'ergo', slug:'ergodic-theory', name:'Ergodic Theory', level:4, x:660, y:448, v:[1,5], needs:['measure','dyn'],
    idea:'Follow one point for ever, or look at all of them once: when do you see the same thing?' },
  { id:'ellip', slug:'elliptic-curves', name:'Elliptic Curves', level:4, x:875, y:288, v:[1,3], needs:['ring','elemnt','complex'],
    idea:'Cubic curves whose points can be added, and the number theory that hides in them.' },
  { id:'cat', slug:'category-theory', name:'Category Theory', level:4, x:230, y:288, v:[0,4], needs:['group','pointset'],
    idea:'Forget what things are made of and look only at the maps between them.' },
  { id:'model', slug:'model-theory-and-forcing', name:'Model Theory & Forcing', level:4, x:660, y:288, v:[1,4], needs:['logic','set'],
    idea:'What a language can say about a world, and how to build a world where the answer changes.' },
  { id:'learn', slug:'machine-learning', name:'Machine Learning', level:4, x:875, y:448, v:[0,6], needs:['probth','contopt'],
    idea:'Why a machine that has seen a few examples may be trusted with the rest, and when it may not.' }
];

/* Destinations offered to a new visitor, in their words rather than ours. */
var GOALS = [
  { id:'calculus', say:'Calculus, properly this time' },
  { id:'crypto',   say:'How a secret survives on the internet' },
  { id:'set',      say:'Why some infinities are bigger' },
  { id:'galois',   say:'Why the quintic has no formula' },
  { id:'diffgeo',  say:'Curved space' },
  { id:'markov',   say:'Randomness, and where it settles' },
  { id:'pde',      say:'Heat, waves and how they move' },
  { id:'game',     say:'How to out-think an opponent' },
  { id:'dyn',      say:'Chaos' },
  { id:'comput',   say:'What no computer can ever do' }
];

/* The "where should I start?" check. Being able to do one of these on paper
   means the stones in `knows` (and everything below them) can be skipped. */
var CHECKS = [
  { q:'What is $3 + 4 \\times (6 - 2)$?', a:'$19$. Brackets, then multiplication, then addition.', knows:['arith'] },
  { q:'Work out $\\frac{2}{3} + \\frac{3}{5}$ without a calculator.', a:'$\\frac{19}{15}$, from $\\frac{10}{15} + \\frac{9}{15}$.', knows:['prealg'] },
  { q:'Solve $2x^2 - 3x - 4 = 0$ exactly.', a:'$x = \\dfrac{3 \\pm \\sqrt{41}}{4}$.', knows:['elemalg'] },
  { q:'A triangle has sides $7$ and $10$ with $60^\\circ$ between them. How long is the third side?', a:'$\\sqrt{79} \\approx 8.9$, by the law of cosines.', knows:['geobasics','trig'] },
  { q:'Solve $5e^{2t} = 40$ for $t$.', a:'$t = \\frac{1}{2}\\ln 8 \\approx 1.04$.', knows:['precalc'] },
  { q:'Differentiate $\\sin(x^3)$, then find $\\int x e^x \\, dx$.', a:'$3x^2\\cos(x^3)$, and $xe^x - e^x + C$.', knows:['calculus'] },
  { q:'Find the eigenvalues of $\\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}$.', a:'$3$ and $1$.', knows:['linalg'] },
  { q:'Prove that if $n^2$ is even then $n$ is even.', a:'By the contrapositive: if $n = 2k+1$ then $n^2 = 2(2k^2+2k)+1$, which is odd.', knows:['proofs'] }
];

if (typeof module !== 'undefined') module.exports = { LEVELS: LEVELS, STONES: STONES, GOALS: GOALS, CHECKS: CHECKS };
