/* Beginner topics. Each step: t title, q the question it answers, s section of the book,
   p [first, last] page as the reader counts them, x problems as [question, solution]. */
(function (r) {
  var S = this.STEPS = this.STEPS || {};

  S.arith = { main: 'pdfs/openstax_prealgebra.pdf', steps: [
    { t: 'Place value', q: 'How do ten marks manage to write every number there is?', s: 'Introduction to Whole Numbers', p: [15, 31], x: [
      [r`Write $40{,}306$ as a sum of the values of its digits.`, r`$40{,}000 + 300 + 6$. The two zeros contribute nothing, but without them the $4$ would mean four hundred or four thousand.`],
      [r`Round $7{,}846$ to the nearest hundred, and say how you decided.`, r`$7{,}800$. It lies between $7{,}800$ and $7{,}900$, and the halfway point is $7{,}850$. Since $7{,}846$ is below halfway, it goes down.`] ] },
    { t: 'Adding and taking away', q: 'Why does borrowing work?', s: 'Add Whole Numbers; Subtract Whole Numbers', p: [32, 62], x: [
      [r`Work out $4{,}003 - 1{,}587$, then check it with an addition.`, r`$2{,}416$. Check: $2{,}416 + 1{,}587 = 4{,}003$. Borrowing here swaps one of the four thousands for $9$ hundreds, $9$ tens and $10$ ones, which is the same amount written differently.`] ] },
    { t: 'Multiplying and dividing', q: 'What is long multiplication really adding up?', s: 'Multiply Whole Numbers; Divide Whole Numbers', p: [63, 99], x: [
      [r`Find $47 \times 36$ by cutting a $47$ by $36$ rectangle into four easy pieces.`, r`$40\times30 + 40\times6 + 7\times30 + 7\times6 = 1200 + 240 + 210 + 42 = 1692$. Long multiplication adds the same four pieces, two at a time.`],
      [r`Divide $1000$ by $7$. What is the remainder, and how can you check it?`, r`$142$ remainder $6$. Check: $142 \times 7 = 994$ and $994 + 6 = 1000$.`] ] },
    { t: 'The order things happen in', q: 'Who decided that multiplication goes first?', s: 'Use the Language of Algebra', p: [109, 128], x: [
      [r`Work out $3 + 4 \times (6-2)^2 \div 8$.`, r`$11$. The bracket is $4$, squared is $16$, times $4$ is $64$, divided by $8$ is $8$, and $3 + 8 = 11$.`],
      [r`Put one pair of brackets into $8 - 3 \times 2 + 1$ so that it equals $11$.`, r`$(8-3)\times 2 + 1 = 11$. The order of operations is an agreement that saves us writing brackets. When we want a different order, we have to write them.`] ] },
    { t: 'Below zero', q: 'Why is a negative times a negative positive?', s: 'Integers: adding, subtracting, multiplying', p: [191, 257], x: [
      [r`Work out $-3 - (-8)$ and $\dfrac{(-4)(-6)}{-3}$.`, r`$-3 - (-8) = -3 + 8 = 5$. And $(-4)(-6) = 24$, so the second is $24 \div (-3) = -8$.`],
      [r`Use the fact that $(-3)\times\bigl(4 + (-4)\bigr) = 0$ to explain why $(-3)\times(-4)$ must be $12$.`, r`Multiply out: $(-3)\times4 + (-3)\times(-4) = 0$. The first part is $-12$, so the second has to be $+12$ to bring the total back to $0$. Any other answer would break the distributive law.`] ] },
    { t: 'Primes and factors', q: 'What are numbers made of?', s: 'Multiples, Factors and Prime Factorization', p: [157, 180], x: [
      [r`Write $360$ as a product of primes.`, r`$360 = 2^3 \times 3^2 \times 5$.`],
      [r`Two lights flash together now. One flashes every $12$ seconds, the other every $18$. When do they next flash together?`, r`After $36$ seconds, the least common multiple. $12 = 2^2\times3$ and $18 = 2\times3^2$, so we need $2^2 \times 3^2 = 36$.`] ] }
  ] };

  S.prealg = { main: 'pdfs/openstax_prealgebra.pdf', steps: [
    { t: 'Fractions are numbers', q: 'Where does a fraction live on the number line?', s: 'Visualize Fractions', p: [281, 304], x: [
      [r`Which is bigger, $\frac{7}{4}$ or $\frac{5}{3}$? Show it without decimals.`, r`$\frac{7}{4}$. In twelfths they are $\frac{21}{12}$ and $\frac{20}{12}$.`] ] },
    { t: 'Fraction arithmetic', q: 'Why do you need the same denominator to add, but not to multiply?', s: 'Multiply, Divide, Add and Subtract Fractions', p: [305, 371], x: [
      [r`Work out $\frac{2}{3} + \frac{3}{5}$.`, r`$\frac{10}{15} + \frac{9}{15} = \frac{19}{15}$. Adding needs pieces of the same size, so both become fifteenths.`],
      [r`Work out $\frac{3}{4} \div \frac{2}{5}$ and say what question it answers.`, r`$\frac{3}{4}\times\frac{5}{2} = \frac{15}{8}$. It asks how many two-fifths fit into three-quarters: a little under two.`] ] },
    { t: 'Decimals and percentages', q: 'Why does 20% up then 20% down not bring you back?', s: 'Decimals and Fractions; Understand Percent', p: [453, 541], x: [
      [r`A price rises by $20\%$, then falls by $20\%$. What has happened overall?`, r`It has fallen by $4\%$. The changes multiply: $1.2 \times 0.8 = 0.96$. The second $20\%$ is taken from a bigger number.`],
      [r`Write $\frac{3}{8}$ as a percentage.`, r`$3 \div 8 = 0.375$, which is $37.5\%$.`] ] },
    { t: 'Ratio and proportion', q: 'When two things grow together, what stays fixed?', s: 'Solve Proportions and their Applications', p: [578, 595], x: [
      [r`Three kilos of apples cost $\$7.50$. What do five kilos cost?`, r`$\$12.50$. One kilo is $\$2.50$, and that price per kilo is the thing that stays fixed.`],
      [r`On a $1:50{,}000$ map two villages are $6$ cm apart. How far is it really?`, r`$6 \times 50{,}000 = 300{,}000$ cm $= 3$ km.`] ] },
    { t: 'The unknown', q: 'What does it mean to solve for something?', s: 'Solving Linear Equations', p: [673, 712], x: [
      [r`I double a number and add $9$. I get $31$. What was the number? Write it as an equation first.`, r`$2x + 9 = 31$, so $2x = 22$ and $x = 11$.`],
      [r`Solve $5x - 7 = 2x + 11$ and check your answer.`, r`Take $2x$ from both sides: $3x - 7 = 11$. Add $7$: $3x = 18$, so $x = 6$. Check: $5\cdot6-7 = 23$ and $2\cdot6+11 = 23$.`] ] },
    { t: 'Drawing an equation', q: 'How can a line be the same thing as a rule?', s: 'Graphs, and the Slope of a Line', p: [963, 1049], x: [
      [r`A line passes through $(1,2)$ and $(4,11)$. What is its slope?`, r`$\dfrac{11-2}{4-1} = 3$. Every step right goes three steps up.`],
      [r`Does the point $(10, 29)$ lie on that line?`, r`Yes. From $(1,2)$ go $9$ right, so $27$ up, reaching $(10,29)$. The rule is $y = 3x - 1$.`] ] }
  ] };

  S.elemalg = { main: 'pdfs/elemalg_example_d917a4.pdf', steps: [
    { t: 'Equations with brackets in them', q: 'What are you allowed to do to both sides?', s: '1.3 General Linear Equations', p: [37, 42], x: [
      [r`Solve $3(2x-4) - (x+5) = 13$.`, r`$6x - 12 - x - 5 = 13$, so $5x = 30$ and $x = 6$. The usual slip is the sign in front of the $5$: the minus applies to the whole bracket.`],
      [r`The area of a triangle is $A = \frac12 bh$. Rearrange it to give $h$.`, r`$h = \dfrac{2A}{b}$. Double both sides, then divide by $b$.`] ] },
    { t: 'Lines', q: 'How much do you need to know to pin down a line?', s: '2.3–2.4 Slope-Intercept and Point-Slope Form', p: [102, 111], x: [
      [r`Find the line through $(2,5)$ with slope $-3$.`, r`$y - 5 = -3(x-2)$, so $y = -3x + 11$. Check: $-3\cdot2+11 = 5$.`] ] },
    { t: 'Two unknowns at once', q: 'What does it look like when two equations disagree?', s: '4.2–4.3 Substitution and Elimination', p: [139, 150], x: [
      [r`Solve $2x + 3y = 12$ and $x - y = 1$ together.`, r`$x = y+1$, so $2y + 2 + 3y = 12$, giving $y = 2$ and $x = 3$. The two lines cross at $(3,2)$.`],
      [r`What happens with $x + y = 2$ and $2x + 2y = 5$? What does the picture look like?`, r`There is no solution. The first says $2x+2y = 4$, which contradicts the second. The lines are parallel and never meet.`] ] },
    { t: 'Multiplying out, and undoing it', q: 'Why is factoring worth the trouble?', s: '5.5 Multiply Polynomials; 6.3 Trinomials', p: [196, 225], x: [
      [r`Expand $(2x-3)^2$.`, r`$4x^2 - 12x + 9$. The middle term comes from two equal pieces, $-6x$ and $-6x$. Leaving it out is the most common mistake in algebra.`],
      [r`Factor $x^2 - x - 12$ and use it to solve $x^2 - x - 12 = 0$.`, r`$(x-4)(x+3) = 0$, so $x = 4$ or $x = -3$. A product is zero only when one of its factors is zero, which is what makes factoring useful.`] ] },
    { t: 'Quadratics', q: 'Where does the quadratic formula come from?', s: '9.3–9.4 Complete the Square, Quadratic Formula', p: [337, 347], x: [
      [r`Solve $x^2 + 6x - 7 = 0$ by completing the square.`, r`$(x+3)^2 = 16$, so $x + 3 = \pm4$ and $x = 1$ or $x = -7$.`],
      [r`Solve $2x^2 - 3x - 4 = 0$ exactly.`, r`$x = \dfrac{3 \pm \sqrt{9+32}}{4} = \dfrac{3 \pm \sqrt{41}}{4}$.`] ] },
    { t: 'Functions and powers', q: 'What is $f(x+1)$ asking you to do?', s: '10.1 Function Notation; 10.4 Exponential Functions', p: [386, 409], x: [
      [r`If $f(x) = x^2 - 2x$, simplify $f(x+1)$.`, r`$(x+1)^2 - 2(x+1) = x^2 + 2x + 1 - 2x - 2 = x^2 - 1$. Replace every $x$ by the whole of $x+1$.`],
      [r`Solve $2^{3x-1} = 32$.`, r`$32 = 2^5$, so $3x - 1 = 5$ and $x = 2$.`] ] }
  ] };

  S.geobasics = { main: 'pdfs/geobasics_example_d4774d.pdf', steps: [
    { t: 'Parallel lines', q: 'How do you know two lines never meet, without walking along them?', s: '1.4 Parallel Lines', p: [35, 47], x: [
      [r`A line crosses two parallel lines. Two alternate interior angles are $3x + 10$ and $5x - 20$ degrees. Find them.`, r`Alternate interior angles are equal, so $3x+10 = 5x-20$ and $x = 15$. Both are $55^\circ$.`] ] },
    { t: 'The angles of a triangle', q: 'Why is it always 180, for every triangle ever drawn?', s: '1.5 Triangles', p: [48, 57], x: [
      [r`Prove that the angles of a triangle add up to $180^\circ$. Hint: draw a line through one corner, parallel to the opposite side.`, r`At that corner, three angles sit along the new straight line. One is the triangle’s own angle there. The other two equal the triangle’s remaining angles, because they are alternate interior angles. A straight line is $180^\circ$, so the three add to $180^\circ$.`],
      [r`The angles of a triangle are in the ratio $2:3:4$. What are they?`, r`Nine equal parts make $180^\circ$, so one part is $20^\circ$: the angles are $40^\circ$, $60^\circ$, $80^\circ$.`] ] },
    { t: 'When are two triangles the same?', q: 'How little can you measure and still be sure?', s: '2.2–2.3 The SAS, ASA and AAS Theorems', p: [72, 86], x: [
      [r`Triangle $ABC$ has $AB = AC$. Prove that the angles at $B$ and $C$ are equal.`, r`Draw the line from $A$ that halves the angle at $A$, meeting $BC$ at $D$. Triangles $ABD$ and $ACD$ share $AD$, have $AB = AC$, and have equal angles at $A$. By SAS they are congruent, so the angles at $B$ and $C$ match.`] ] },
    { t: 'Same shape, different size', q: 'How do you measure a tree without climbing it?', s: '4.2 Similar Triangles', p: [149, 163], x: [
      [r`A $1.5$ m stick casts a $2$ m shadow. At the same moment a tree casts a $12$ m shadow. How tall is the tree?`, r`$9$ m. The sun’s rays make similar triangles, so $\frac{h}{12} = \frac{1.5}{2}$.`] ] },
    { t: 'Pythagoras', q: 'What is so special about a right angle?', s: '4.4 Pythagorean Theorem', p: [169, 185], x: [
      [r`A right triangle has legs $5$ and $12$. How long is the hypotenuse?`, r`$\sqrt{25 + 144} = \sqrt{169} = 13$.`],
      [r`Is a triangle with sides $7$, $9$, $12$ right-angled? If not, is its largest angle bigger or smaller than $90^\circ$?`, r`Not right-angled: $49 + 81 = 130$, but $12^2 = 144$. The longest side is longer than a right angle would make it, so the angle opposite it is more than $90^\circ$.`] ] },
    { t: 'Circles', q: 'Why does the same number turn up in the edge and the area?', s: '7.5–7.6 Circumference and Area of a Circle', p: [326, 350], x: [
      [r`A slice of a circle of radius $6$ has an angle of $60^\circ$. Find its area and the length of its curved edge.`, r`It is one sixth of the circle. Area $\frac{36\pi}{6} = 6\pi$. Curved edge $\frac{12\pi}{6} = 2\pi$.`] ] }
  ] };

  S.trig = { main: 'pdfs/trig_example_cd5380.pdf', steps: [
    { t: 'Sine, cosine, tangent', q: 'Why do these ratios depend only on the angle?', s: '1.2 Trigonometric Functions of an Acute Angle', p: [15, 21], x: [
      [r`An acute angle has $\sin\theta = \frac35$. Find $\cos\theta$ and $\tan\theta$ without finding $\theta$.`, r`Draw a right triangle with opposite side $3$ and hypotenuse $5$. The remaining side is $4$, so $\cos\theta = \frac45$ and $\tan\theta = \frac34$.`] ] },
    { t: 'Finding what you cannot reach', q: 'What does one angle and one length buy you?', s: '1.3 Applications and Solving Right Triangles', p: [22, 31], x: [
      [r`You stand $50$ m from a tower. Its top is $32^\circ$ above the horizontal. How tall is it, ignoring your own height?`, r`$50\tan 32^\circ \approx 31.2$ m.`] ] },
    { t: 'Triangles with no right angle', q: 'What replaces Pythagoras?', s: '2.1–2.2 The Laws of Sines and Cosines', p: [46, 58], x: [
      [r`Two sides of a triangle are $7$ and $10$, with $60^\circ$ between them. Find the third side.`, r`$c^2 = 49 + 100 - 2\cdot7\cdot10\cos60^\circ = 79$, so $c \approx 8.89$.`],
      [r`What does the law of cosines become when the angle is $90^\circ$?`, r`$\cos 90^\circ = 0$, so the last term vanishes and it is Pythagoras’ theorem. The extra term measures how far the angle is from being right.`] ] },
    { t: 'Identities', q: 'How can an equation be true for every angle?', s: '3.1–3.2 Basic Identities; Sum and Difference Formulas', p: [73, 85], x: [
      [r`Find $\sin 75^\circ$ exactly.`, r`$\sin(45^\circ+30^\circ) = \frac{\sqrt2}{2}\cdot\frac{\sqrt3}{2} + \frac{\sqrt2}{2}\cdot\frac12 = \dfrac{\sqrt6+\sqrt2}{4}$.`],
      [r`Show that $\tan\theta + \cot\theta = \sec\theta\,\csc\theta$.`, r`$\dfrac{\sin\theta}{\cos\theta} + \dfrac{\cos\theta}{\sin\theta} = \dfrac{\sin^2\theta+\cos^2\theta}{\sin\theta\cos\theta} = \dfrac{1}{\sin\theta\cos\theta}$, which is $\sec\theta\csc\theta$.`] ] },
    { t: 'Radians', q: 'Why throw away a perfectly good 360?', s: '4.1–4.2 Radians and Degrees; Arc Length', p: [95, 102], x: [
      [r`Write $150^\circ$ in radians, then find the length of that arc on a circle of radius $4$.`, r`$\frac{5\pi}{6}$, and the arc is $4 \times \frac{5\pi}{6} = \frac{10\pi}{3}$. In radians, arc length is just radius times angle. That is the reason for using them.`] ] },
    { t: 'Waves', q: 'What do circles have to do with waves?', s: '5.1 Graphing; 6.1 Solving Trigonometric Equations', p: [111, 140], x: [
      [r`For $y = 3\sin 2x$, give the greatest height and how long one full wave takes.`, r`The height is $3$. One wave takes $\pi$, because $2x$ needs to run through $2\pi$.`],
      [r`Find every solution of $2\sin x = 1$ with $0 \le x < 2\pi$.`, r`$x = \frac{\pi}{6}$ and $x = \frac{5\pi}{6}$. A calculator only gives the first. The circle shows you the second.`] ] }
  ] };

  S.precalc = { main: 'pdfs/precalc_balanced_cfc8fd.pdf', steps: [
    { t: 'Average rate of change', q: 'How fast, on average?', s: '1.3 The Average Rate of Change of a Function', p: [32, 45], x: [
      [r`Find the average rate of change of $f(x) = x^2$ from $x=1$ to $x=3$, then from $x=a$ to $x=a+h$.`, r`$\frac{9-1}{2} = 4$. In general $\frac{(a+h)^2 - a^2}{h} = 2a + h$. Notice what is left when $h$ is tiny. That is where calculus starts.`] ] },
    { t: 'Joining and undoing', q: 'Can every function be reversed?', s: '1.6–1.7 Composite and Inverse Functions', p: [70, 93], x: [
      [r`With $f(x) = 2x+3$ and $g(x) = x^2$, find $f(g(x))$ and $g(f(x))$.`, r`$f(g(x)) = 2x^2 + 3$ and $g(f(x)) = (2x+3)^2$. Order matters.`],
      [r`Find the inverse of $f(x) = 2x + 3$. Why does $g(x) = x^2$ not have one on the whole number line?`, r`$f^{-1}(x) = \frac{x-3}{2}$. But $g(2) = g(-2) = 4$, so from $4$ you cannot tell where you came from.`] ] },
    { t: 'Moving a graph around', q: 'Why does $x-3$ move a graph to the right?', s: '1.8 Transformations of Functions', p: [94, 109], x: [
      [r`Describe how to get $y = -2(x-3)^2 + 5$ from $y = x^2$. Where is its highest point?`, r`Move right $3$, stretch vertically by $2$, flip upside down, move up $5$. The highest point is $(3,5)$.`] ] },
    { t: 'Growing by a fixed percentage', q: 'Why does it look like nothing, then look like everything?', s: '3.1 Exponential Growth and Decay', p: [169, 180], x: [
      [r`A town of $200$ people grows by $5\%$ a year. Write a formula, and find the population after ten years.`, r`$P(t) = 200 \times 1.05^t$, and $P(10) \approx 326$. Adding $5\%$ of the original ten times would give only $300$.`] ] },
    { t: 'Logarithms', q: 'How long until it doubles?', s: '3.4–3.5 What a Logarithm Is; Properties', p: [198, 214], x: [
      [r`Solve $3 \cdot 2^t = 48$.`, r`$2^t = 16$, so $t = 4$. A logarithm is the answer to the question “what power?”`],
      [r`Solve $5e^{2t} = 40$.`, r`$e^{2t} = 8$, so $2t = \ln 8$ and $t = \frac12\ln 8 \approx 1.04$.`] ] },
    { t: 'Where functions break', q: 'What happens near a point where you divide by zero?', s: '5.4–5.5 Rational Functions and their Key Features', p: [293, 316], x: [
      [r`Describe what $r(x) = \dfrac{x^2-4}{x^2-x-2}$ does at $x = 2$, at $x = -1$, and far out to the right.`, r`It factors as $\frac{(x-2)(x+2)}{(x-2)(x+1)}$. At $x=2$ there is a hole, at height $\frac43$. At $x=-1$ it shoots off to infinity. Far to the right it settles towards $1$.`] ] }
  ] };

  S.countprob = { main: 'pdfs/countprob_balanced_94d9b1.pdf', steps: [
    { t: 'Listing what could happen', q: 'What does “a one in six chance” actually claim?', s: '1.2 Discrete Probability Distributions', p: [26, 48], x: [
      [r`Two dice are rolled. What is the chance that they add up to $10$ or more?`, r`$\frac{6}{36} = \frac16$. Of the $36$ equally likely pairs, three make $10$, two make $11$ and one makes $12$.`] ] },
    { t: 'Arrangements', q: 'How many people before two share a birthday?', s: '3.1 Permutations', p: [83, 99], x: [
      [r`Five different books go on a shelf, and two of them must stand side by side. How many arrangements are there?`, r`$48$. Tie the two together: now four things can be ordered in $4! = 24$ ways, and the pair can be tied in $2$ orders.`],
      [r`Write down the chance that $23$ people all have different birthdays. Is it more or less than a half?`, r`$\frac{365}{365}\cdot\frac{364}{365}\cdots\frac{343}{365} \approx 0.493$. Just under a half, so a shared birthday is slightly more likely than not.`] ] },
    { t: 'Choices', q: 'What changes when the order stops mattering?', s: '3.2 Combinations', p: [100, 127], x: [
      [r`How many committees of three can be chosen from ten people?`, r`$\binom{10}{3} = \frac{10\cdot9\cdot8}{3\cdot2\cdot1} = 120$. We divide by $6$ because each committee was counted once for every order.`],
      [r`A fair coin is tossed five times. What is the chance of exactly three heads?`, r`$\binom53 / 2^5 = \frac{10}{32} = \frac{5}{16}$.`] ] },
    { t: 'New information', q: 'You test positive. How worried should you be?', s: '4.1 Discrete Conditional Probability', p: [141, 169], x: [
      [r`One person in a hundred has a disease. A test catches it $99\%$ of the time, but also wrongly flags $5\%$ of healthy people. You test positive. What is the chance that you have it?`, r`One in six. Of $10{,}000$ people, $100$ are ill and $99$ of them test positive. Of the $9{,}900$ healthy, $495$ test positive. So $\frac{99}{99+495} = \frac16$. Most positives come from the much larger healthy group.`] ] },
    { t: 'A puzzle about doors', q: 'Why did so many clever people get this wrong?', s: '4.3 Paradoxes', p: [183, 190], x: [
      [r`A prize is behind one of three doors. You pick one. The host, who knows where it is, opens another door with nothing behind it and offers you a swap. Should you take it?`, r`Yes. Your first pick is right one time in three. When it is wrong, which is two times in three, the host has shown you exactly where the prize is not, so swapping wins. Swapping wins with chance $\frac23$.`] ] },
    { t: 'What to expect', q: 'Is this game worth playing?', s: '6.1 Expected Value of Discrete Random Variables', p: [233, 264], x: [
      [r`You pay $\$1$ to roll a die. A six pays $\$5$, anything else pays nothing. On average, what happens each time you play?`, r`You lose about $17$ cents. The average payout is $5 \times \frac16 = \frac56$, and you paid $\$1$, so you are $\frac16$ of a dollar down.`] ] }
  ] };
}).call(typeof window !== 'undefined' ? window : globalThis, String.raw);
