/* Intermediate topics. Same shape as steps-1.js. */
(function (r) {
  var S = this.STEPS = this.STEPS || {};
  var PROOF = 'pdfs/book_of_proof_r_hammack.pdf';

  S.calculus = { main: 'pdfs/calculus_balanced_ae533d.pdf', steps: [
    { t: 'How fast, right now?', q: 'Speed needs two moments. How can there be a speed at one?', s: 'How do we measure velocity? The notion of limit', p: [21, 44], x: [
      [r`A ball has rolled $s(t) = t^2$ metres after $t$ seconds. Find its average speed from $t=3$ to $t=3+h$. What does that say about its speed at exactly $t=3$?`, r`$\frac{(3+h)^2-9}{h} = 6 + h$. As the interval shrinks this closes in on $6$ metres per second, and that is what we mean by the speed at $t=3$.`],
      [r`Find $\displaystyle\lim_{x\to3}\frac{x^2-9}{x-3}$. What is the value of the fraction at $x=3$ itself?`, r`The limit is $6$, since the fraction equals $x+3$ everywhere except at $x=3$. At $x=3$ it has no value at all. A limit only cares about what happens nearby.`] ] },
    { t: 'The derivative', q: 'What is left of a curve if you zoom in forever?', s: 'The derivative of a function at a point; The derivative function', p: [45, 70], x: [
      [r`Use the definition to find the derivative of $f(x) = \frac1x$.`, r`$\dfrac{1}{h}\left(\dfrac{1}{x+h} - \dfrac1x\right) = \dfrac{-1}{x(x+h)}$, which tends to $-\dfrac{1}{x^2}$.`],
      [r`Find the tangent line to $y = x^3$ at $x = 2$.`, r`The slope is $3\cdot2^2 = 12$ and the point is $(2,8)$, so $y = 12x - 16$.`] ] },
    { t: 'Rules that save time', q: 'Why is the derivative of a product not the product of the derivatives?', s: 'Elementary derivative rules; Product and quotient rules', p: [123, 149], x: [
      [r`Differentiate $3x^4 - 5x + 2$ and $x^2\sin x$.`, r`$12x^3 - 5$, and $2x\sin x + x^2\cos x$.`],
      [r`Use $f(x) = g(x) = x$ to show that $(fg)' = f'g'$ cannot be right.`, r`$fg = x^2$ has derivative $2x$, but $f'g' = 1$. The true rule gives $1\cdot x + x\cdot1 = 2x$: each factor takes a turn at changing.`] ] },
    { t: 'The chain rule', q: 'If one thing drives another and that drives a third, how do the speeds combine?', s: 'The chain rule', p: [156, 166], x: [
      [r`Differentiate $\sin(x^3)$ and $e^{-x^2/2}$.`, r`$3x^2\cos(x^3)$ and $-x\,e^{-x^2/2}$.`],
      [r`A balloon’s radius grows at $2$ cm per second. How fast is its volume growing when the radius is $10$ cm?`, r`$V = \frac43\pi r^3$, so $\frac{dV}{dt} = 4\pi r^2\,\frac{dr}{dt} = 4\pi\cdot100\cdot2 = 800\pi$ cubic centimetres per second.`] ] },
    { t: 'Best and worst', q: 'How do you find the top of a hill you cannot see?', s: 'Using derivatives to identify extreme values; Applied optimization', p: [210, 248], x: [
      [r`Squares of side $x$ are cut from the corners of a $12$ by $12$ sheet and the sides folded up to make an open box. Which $x$ gives the largest volume?`, r`$V = x(12-2x)^2$ and $V' = (12-2x)(12-6x)$, which is zero at $x=2$ and $x=6$. At $x=6$ nothing is left, so $x=2$, with volume $128$.`] ] },
    { t: 'The fundamental theorem', q: 'Why should area have anything to do with slope?', s: 'The definite integral; The Fundamental Theorem of Calculus', p: [278, 310], x: [
      [r`Evaluate $\int_0^2 (3x^2+1)\,dx$ and $\int_0^\pi \sin x\,dx$.`, r`$\bigl[x^3 + x\bigr]_0^2 = 10$, and $\bigl[-\cos x\bigr]_0^\pi = 2$.`],
      [r`Let $A(x)$ be the area under $y = f(t)$ from $0$ to $x$. Explain in words why $A'(x) = f(x)$.`, r`Move $x$ along by a tiny amount $h$. The extra area is a sliver of width $h$ and height very close to $f(x)$, so the area grows by about $f(x)\,h$. Divide by $h$: the rate at which area grows is the height of the curve.`] ] },
    { t: 'Finding antiderivatives', q: 'Is there a recipe for going backwards?', s: 'Integration by substitution; Integration by parts', p: [335, 358], x: [
      [r`Find $\int x\,e^{x^2}\,dx$ and $\int x\,e^x\,dx$. They look alike. Why do they need different methods?`, r`The first is $\frac12e^{x^2} + C$, by substituting $u = x^2$: the $x$ outside is what the chain rule would have produced. The second is $xe^x - e^x + C$, by parts: here the $x$ is a genuine second factor.`] ] },
    { t: 'Curves out of polynomials', q: 'How does a calculator know the cosine of anything?', s: 'Taylor polynomials; Taylor series', p: [520, 562], x: [
      [r`Write the degree-four Taylor polynomial of $\cos x$ at $0$ and use it to estimate $\cos 0.2$.`, r`$1 - \frac{x^2}{2} + \frac{x^4}{24}$, which gives $1 - 0.02 + 0.0000667 = 0.9800667$. The true value agrees to at least six decimal places.`] ] }
  ] };

  S.linalg = { main: 'pdfs/linalg_balanced_6d98c8.pdf', steps: [
    { t: 'Gauss’s method', q: 'How do you solve many equations at once without getting lost?', s: 'Solving Linear Systems: Gauss’s Method', p: [12, 22], x: [
      [r`Solve $x+y+z=6$, $\;2x-y+z=3$, $\;x+2y-z=2$.`, r`Subtract twice the first from the second: $-3y - z = -9$. Subtract the first from the third: $y - 2z = -4$. Together $z = 3$, $y = 2$, and then $x = 1$.`],
      [r`For which $k$ does $x+y=1$, $2x+ky=2$ have more than one solution?`, r`Only $k=2$, when the second equation repeats the first. For every other $k$ the only solution is $x=1$, $y=0$.`] ] },
    { t: 'When there are many answers', q: 'What shape is the set of all solutions?', s: 'Describing the Solution Set', p: [23, 44], x: [
      [r`Describe every solution of $x+2y-z=3$, $\;2x+4y-z=8$.`, r`Subtracting twice the first gives $z=2$, then $x = 5-2y$. All solutions: $\begin{pmatrix}5\\0\\2\end{pmatrix} + y\begin{pmatrix}-2\\1\\0\end{pmatrix}$, a line. One particular answer, plus everything that solves the equations with zeros on the right.`] ] },
    { t: 'Length and angle', q: 'What does a right angle mean in ten dimensions?', s: 'Linear Geometry: Vectors; Length and Angle Measures', p: [45, 59], x: [
      [r`Find the angle between $(1,2,2)$ and $(2,0,1)$.`, r`$\cos\theta = \dfrac{4}{3\sqrt5} \approx 0.596$, so about $53^\circ$.`],
      [r`Find a nonzero vector at right angles to both $(1,0,1)$ and $(0,1,1)$.`, r`$(1,1,-1)$, or any multiple. Both dot products must be zero: $x+z=0$ and $y+z=0$.`] ] },
    { t: 'Vector spaces', q: 'What do arrows, polynomials and sounds have in common?', s: 'Definition of Vector Space; Subspaces and Spanning Sets', p: [94, 117], x: [
      [r`Is the set of points $(x,y)$ with $xy = 0$ a subspace of $\mathbb{R}^2$?`, r`No. It contains $(1,0)$ and $(0,1)$ but not their sum, $(1,1)$.`],
      [r`Is the set of polynomials $p$ of degree at most $2$ with $p(1)=0$ a subspace?`, r`Yes. If $p(1)=q(1)=0$ then $(p+q)(1)=0$ and $(cp)(1)=0$, and the zero polynomial is in it.`] ] },
    { t: 'Independence', q: 'Which of these vectors are pulling their weight?', s: 'Linear Independence', p: [118, 130], x: [
      [r`Are $(1,2,3)$, $(0,1,2)$ and $(1,0,-1)$ independent?`, r`No: $(1,2,3) - 2(0,1,2) = (1,0,-1)$. The third is already reachable from the first two.`] ] },
    { t: 'Basis and dimension', q: 'How many numbers do you need to say where you are?', s: 'Basis and Dimension', p: [131, 153], x: [
      [r`Find a basis for the plane $x - 2y + z = 0$. What is its dimension?`, r`$x = 2y - z$, so every point is $y(2,1,0) + z(-1,0,1)$. Those two vectors are a basis, and the dimension is $2$.`],
      [r`What is the rank of $\begin{pmatrix}1&2&3\\2&4&6\\1&0&1\end{pmatrix}$?`, r`$2$. The second row is twice the first, and the third is not a multiple of the first.`] ] },
    { t: 'Linear maps', q: 'What can a map lose, and what does it have to keep?', s: 'Homomorphisms; Range Space and Null Space', p: [201, 221], x: [
      [r`For $h(x,y,z) = (x+y,\;y+z)$, find everything sent to zero, and check it against the dimension of the range.`, r`$x=-y$ and $z=-y$, so the null space is the line through $(1,-1,1)$, of dimension $1$. The range is all of $\mathbb{R}^2$, dimension $2$. And $1+2=3$, the dimension we started with. Nothing goes missing without being accounted for.`] ] },
    { t: 'Matrices', q: 'Why is matrix multiplication so strange?', s: 'Computing Linear Maps; Matrix Multiplication', p: [222, 263], x: [
      [r`Write the matrix $R$ that turns the plane by $90^\circ$ anticlockwise. Work out $R^2$ and say what it does.`, r`$R = \begin{pmatrix}0&-1\\1&0\end{pmatrix}$ and $R^2 = \begin{pmatrix}-1&0\\0&-1\end{pmatrix}$, a half turn. The strange rule for multiplying is exactly what makes “do one, then the other” come out right.`],
      [r`Give two $2\times2$ matrices with $AB \ne BA$, and explain it as motions.`, r`For example, a quarter turn $R$ and the reflection $F = \begin{pmatrix}1&0\\0&-1\end{pmatrix}$. Then $RF = \begin{pmatrix}0&1\\1&0\end{pmatrix}$ but $FR = \begin{pmatrix}0&-1\\-1&0\end{pmatrix}$. Flipping then turning is not turning then flipping.`] ] },
    { t: 'Undoing, and area', q: 'When can a map be reversed?', s: 'Inverses; Determinants as Size Functions', p: [264, 372], x: [
      [r`Find the inverse of $\begin{pmatrix}2&1\\5&3\end{pmatrix}$.`, r`The determinant is $1$, so the inverse is $\begin{pmatrix}3&-1\\-5&2\end{pmatrix}$.`],
      [r`Find the area of the parallelogram with sides $(3,1)$ and $(1,2)$. What would an area of zero tell you?`, r`$3\cdot2 - 1\cdot1 = 5$. Zero area would mean the sides lie along one line: the map has flattened the plane, and there is no way to undo that.`] ] },
    { t: 'The closest point', q: 'What do you do when there is no solution?', s: 'Projection; Line of Best Fit', p: [285, 310], x: [
      [r`Find the point on the line through $(1,1)$ and the origin that is closest to $(2,3)$.`, r`$\dfrac{(2,3)\cdot(1,1)}{(1,1)\cdot(1,1)}(1,1) = (2.5,\,2.5)$. The leftover, $(-0.5,\,0.5)$, is at right angles to the line. Every line of best fit is found this way.`] ] },
    { t: 'Eigenvectors', q: 'Which directions does a map leave alone?', s: 'Diagonalizability; Eigenvalues and Eigenvectors', p: [417, 433], x: [
      [r`Find the eigenvalues and eigenvectors of $A = \begin{pmatrix}2&1\\1&2\end{pmatrix}$.`, r`$(2-\lambda)^2 - 1 = 0$ gives $\lambda = 3$ and $\lambda = 1$, with eigenvectors $(1,1)$ and $(1,-1)$.`],
      [r`Use them to find $A^{10}\begin{pmatrix}1\\0\end{pmatrix}$ without multiplying ten matrices.`, r`$(1,0) = \frac12(1,1) + \frac12(1,-1)$, so the answer is $\frac12\,3^{10}(1,1) + \frac12(1,-1) = (29525,\;29524)$.`] ] }
  ] };

  S.proofs = { main: PROOF, steps: [
    { t: 'Sets', q: 'How do you talk about a collection precisely?', s: 'Chapter 1: Sets', p: [15, 45], x: [
      [r`How many subsets does $\{1,2,3\}$ have? List them, and say why the answer is a power of two.`, r`Eight: $\emptyset$, $\{1\}$, $\{2\}$, $\{3\}$, $\{1,2\}$, $\{1,3\}$, $\{2,3\}$, $\{1,2,3\}$. Each element is either in or out, so there are $2\times2\times2$ choices.`] ] },
    { t: 'Saying exactly what you mean', q: 'What is the opposite of “everybody loves somebody”?', s: 'Chapter 2: Logic', p: [47, 76], x: [
      [r`Write the negation of “for every number $x$ there is a number $y$ with $y > x$”.`, r`“There is a number $x$ such that for every number $y$, $y \le x$.” Every becomes some, some becomes every, and the claim at the end flips.`],
      [r`“If it is raining, the ground is wet.” Which of these says the same thing: “if the ground is wet, it is raining”, or “if the ground is dry, it is not raining”?`, r`The second, called the contrapositive. The first is the converse, and it can fail: someone may have used a hose.`] ] },
    { t: 'Direct proof', q: 'How do you get from what you know to what you want?', s: 'Chapter 4: Direct Proof', p: [125, 139], x: [
      [r`Prove that the sum of two odd numbers is even.`, r`Let the numbers be $2a+1$ and $2b+1$ with $a,b$ whole. Their sum is $2(a+b+1)$, which is twice a whole number. So it is even. Notice that we needed two different letters: the odd numbers need not be equal.`],
      [r`What is wrong with this? “$3+5=8$, $7+9=16$, $11+1=12$, so the sum of two odd numbers is even.”`, r`Three examples are true, but “every” covers infinitely many cases and no list of examples can reach them all.`] ] },
    { t: 'Going in by the back door', q: 'When is it easier to prove something else?', s: 'Chapter 5: Contrapositive Proof', p: [140, 148], x: [
      [r`Prove: if $n^2$ is even, then $n$ is even.`, r`Prove the contrapositive: if $n$ is odd then $n^2$ is odd. Write $n = 2k+1$. Then $n^2 = 2(2k^2+2k)+1$, which is odd. Starting from $n^2$ would have left us needing a square root.`] ] },
    { t: 'Suppose not', q: 'How can assuming something false be useful?', s: 'Chapter 6: Proof by Contradiction', p: [149, 156], x: [
      [r`Prove that $\sqrt2$ is not a fraction.`, r`Suppose $\sqrt2 = \frac ab$ in lowest terms. Then $a^2 = 2b^2$, so $a^2$ is even and $a$ is even; write $a = 2c$. Then $4c^2 = 2b^2$, so $b^2 = 2c^2$ and $b$ is even too. But then $\frac ab$ was not in lowest terms. The assumption has to go.`] ] },
    { t: 'Induction', q: 'How do you prove infinitely many things in one page?', s: 'Chapter 10: Mathematical Induction', p: [192, 210], x: [
      [r`Prove that $1 + 2 + \cdots + n = \frac{n(n+1)}{2}$.`, r`For $n=1$ both sides are $1$. Suppose it holds for $n$. Add $n+1$: $\frac{n(n+1)}{2} + (n+1) = \frac{(n+1)(n+2)}{2}$, which is the formula for $n+1$. The first domino falls and each one knocks over the next.`],
      [r`Prove that $4^n - 1$ is a multiple of $3$ for every $n \ge 1$.`, r`For $n=1$ it is $3$. If $4^n - 1 = 3k$ then $4^{n+1} - 1 = 4(3k+1) - 1 = 12k + 3 = 3(4k+1)$.`] ] },
    { t: 'Proving something is false', q: 'How many counterexamples do you need?', s: 'Chapter 9: Disproof', p: [184, 191], x: [
      [r`Is $n^2 + n + 41$ prime for every whole number $n \ge 0$? It is for $n = 0, 1, 2, \dots, 39$.`, r`No. At $n = 40$ it is $40\cdot41 + 41 = 41^2$. One counterexample is enough, and forty successes in a row prove nothing.`] ] },
    { t: 'Functions, precisely', q: 'What does it take to pair two sets off perfectly?', s: 'Chapter 12: Functions', p: [235, 253], x: [
      [r`Let $f(n) = 2n$ on the integers. Is it injective? Is it surjective?`, r`Injective: if $2a=2b$ then $a=b$. Not surjective: nothing is sent to $1$.`],
      [r`Prove that if $f$ and $g$ are both injective, so is $g\circ f$.`, r`Suppose $g(f(a)) = g(f(b))$. Since $g$ is injective, $f(a) = f(b)$. Since $f$ is injective, $a = b$.`] ] }
  ] };

  S.stats = { main: 'pdfs/openintro_statistics_4e.pdf', steps: [
    { t: 'Describing what you have', q: 'Which “average” should you believe?', s: '2.1 Examining Numerical Data', p: [41, 60], x: [
      [r`Five people wait $2, 3, 3, 4$ and $18$ minutes. Find the mean and the median. Which would you quote, and why?`, r`The mean is $6$ and the median is $3$. The mean is dragged up by one unlucky person, and nobody waited close to $6$ minutes. The median describes a typical wait.`] ] },
    { t: 'Samples wobble', q: 'If you asked a different thousand people, how different would the answer be?', s: '5.1 Point Estimates and Sampling Variability', p: [171, 180], x: [
      [r`In a random poll of $1000$ people, $52\%$ say yes. What is the standard error?`, r`$\sqrt{\frac{0.52\times0.48}{1000}} \approx 0.016$, about $1.6$ percentage points.`] ] },
    { t: 'Confidence intervals', q: 'What exactly are you 95% sure of?', s: '5.2 Confidence Intervals for a Proportion', p: [181, 188], x: [
      [r`Give a $95\%$ confidence interval for that poll. Can the newspaper print “a majority says yes”?`, r`$0.52 \pm 1.96\times0.0158$, so roughly $48.9\%$ to $55.1\%$. It should not print that: values below $50\%$ are still plausible. The $95\%$ describes how often the method works, not the chance for this one interval.`] ] },
    { t: 'Testing a claim', q: 'How surprised do you have to be?', s: '5.3 Hypothesis Testing for a Proportion', p: [189, 205], x: [
      [r`A coin gives $60$ heads in $100$ tosses. Is that good evidence that it is unfair?`, r`A fair coin would give $50$, with standard error $5$, so this is $z = 2$, with a p-value of about $0.046$. That is mildly surprising. A fair coin does something this extreme about once in every twenty-two tries, so if you tested many coins you would expect to see it.`] ] },
    { t: 'Averages from small samples', q: 'What do you pay for having little data?', s: '7.1 One-Sample Means with the t-Distribution', p: [251, 262], x: [
      [r`Sixteen measurements have mean $52$ and standard deviation $8$. Give a $95\%$ confidence interval for the true mean, using $t_{15} \approx 2.13$.`, r`The standard error is $\frac{8}{\sqrt{16}} = 2$, so $52 \pm 4.26$, or about $47.7$ to $56.3$. Using $2.13$ and not $1.96$ is the price of having estimated the spread from so few values.`] ] },
    { t: 'Fitting a line', q: 'What can one measurement tell you about another?', s: '8.2 Least Squares Regression', p: [317, 328], x: [
      [r`$x$ has mean $10$ and standard deviation $2$; $y$ has mean $30$ and standard deviation $5$; their correlation is $0.6$. Find the least squares line.`, r`Slope $0.6\times\frac52 = 1.5$. The line passes through $(10,30)$, so the intercept is $15$ and $\hat y = 15 + 1.5x$.`] ] }
  ] };

  S.game = { main: 'pdfs/game_balanced_c8aaf9.pdf', steps: [
    { t: 'Choices that are always better', q: 'Can two sensible people end up somewhere neither wants to be?', s: '2.2 Strict and Weak Dominance', p: [26, 30], x: [
      [r`Two suspects can each stay silent or confess. Both silent: $1$ year each. Both confess: $5$ years each. If only one confesses, that one goes free and the other gets $10$ years. What does each do?`, r`Confess. Whatever the other does, confessing is better: $0$ beats $1$, and $5$ beats $10$. So both confess and serve $5$ years, although both would prefer $1$ year each.`] ] },
    { t: 'Nash equilibrium', q: 'When does nobody want to change their mind?', s: '2.6 Nash Equilibrium', p: [41, 47], x: [
      [r`You and a friend choose café A or café B without talking. Meeting at A gives you $2$ and them $1$. Meeting at B gives you $1$ and them $2$. Missing each other gives both $0$. Find the pure equilibria.`, r`Both at A, and both at B. In each, switching alone would leave you with $0$. The theory tells you which outcomes are stable, not which one will happen.`] ] },
    { t: 'Thinking backwards', q: 'How do you win a game by starting at the end?', s: '3.2 Backward Induction', p: [81, 87], x: [
      [r`There are $21$ stones. Players take turns to remove $1$, $2$ or $3$. Whoever takes the last stone wins. Should you go first, and what do you take?`, r`Go first and take $1$, leaving $20$. A player facing a multiple of $4$ loses, because whatever they take, you can bring the total for the round to $4$.`] ] },
    { t: 'Risk', q: 'Why would anyone turn down a fair bet?', s: '5.1–5.2 Money Lotteries; Expected Utility', p: [175, 184], x: [
      [r`Your utility for $x$ dollars is $\sqrt x$. A coin toss gives you $100$ dollars or nothing. What certain amount would you happily take in its place?`, r`The expected utility is $\frac12\cdot10 + \frac12\cdot0 = 5$, and $\sqrt{25} = 5$. So $25$ dollars for sure is as good to you as a gamble worth $50$ on average.`] ] },
    { t: 'Being unpredictable', q: 'How can choosing at random be the smart move?', s: '6.2–6.3 Mixed Strategies', p: [206, 216], x: [
      [r`In the café game above, find the equilibrium in which both people choose at random.`, r`Choose so that the other person has no preference. You go to A with chance $p$: they get $p\cdot1$ from A and $(1-p)\cdot2$ from B, equal when $p = \frac23$. In the same way, they go to A with chance $\frac13$.`] ] },
    { t: 'Threats', q: 'When should you ignore one?', s: '4.1–4.4 Imperfect Information; Subgame-Perfect Equilibrium', p: [121, 139], x: [
      [r`A shop says: “open next to me and I will start a price war.” If you open, a war gives you both $-1$, and sharing gives you both $2$. If you stay out you get $0$ and they get $5$. Should you believe the threat?`, r`No. Once you have opened, the shop would be choosing between $-1$ and $2$, so it will share. “Stay out because of the threat” is a Nash equilibrium, but it relies on a promise the shop would not keep. Subgame perfection rules it out.`] ] }
  ] };

  S.enumcomb = { main: 'pdfs/enumcomb_example_4d1a2a.pdf', steps: [
    { t: 'Add, multiply, subtract, divide', q: 'When do you multiply, and when do you add?', s: '2.2–2.4 Counting Principles', p: [20, 25], x: [
      [r`How many four-digit numbers have no repeated digit?`, r`$9\times9\times8\times7 = 4536$. The first digit cannot be $0$. The second can be, but it cannot repeat the first.`] ] },
    { t: 'With and without repeats', q: 'How many ways are there to fill a box of doughnuts?', s: '3.4–3.5 Sets and Multisets', p: [47, 52], x: [
      [r`A shop sells four kinds of doughnut. In how many ways can you buy six?`, r`$\binom93 = 84$. Lay out six doughnuts and three dividers between the kinds. Every row of nine symbols is a different order.`] ] },
    { t: 'Pascal’s triangle', q: 'Why do the same numbers count choices and expand brackets?', s: '4.1–4.3 Pascal’s Triangle; The Binomial Theorem', p: [61, 69], x: [
      [r`What is the coefficient of $x^3$ in $(2+x)^5$?`, r`$\binom53\cdot2^2 = 40$. Choose which three of the five brackets supply the $x$. The other two supply a $2$ each.`] ] },
    { t: 'Pigeonholes', q: 'How can something so obvious be so strong?', s: '5.3–5.6 Counting in Two Ways; the Pigeonhole Principle', p: [82, 92], x: [
      [r`Five points are placed in a square of side $2$. Prove that two of them are at most $\sqrt2$ apart.`, r`Cut the square into four unit squares. Five points, four squares, so two points share one. The furthest apart two points in a unit square can be is its diagonal, $\sqrt2$.`] ] },
    { t: 'Nobody gets their own hat', q: 'How do you count while avoiding several things at once?', s: '2.7 Inclusion–Exclusion', p: [31, 33], x: [
      [r`Four people leave their hats at a door and get them back at random. In how many ways can nobody get their own hat?`, r`$9$. By inclusion–exclusion: $4! - 4\cdot3! + 6\cdot2! - 4\cdot1! + 1 = 24 - 24 + 12 - 4 + 1$.`] ] },
    { t: 'Recurrences and generating functions', q: 'Can a whole infinite sequence be one object?', s: '6.2 Linear Recurrences; 7.2–7.4 Generating Functions', p: [100, 127], x: [
      [r`Solve $a_n = 5a_{n-1} - 6a_{n-2}$ with $a_0 = 0$ and $a_1 = 1$.`, r`Try $a_n = r^n$: $r^2 = 5r - 6$, so $r = 2$ or $3$. Then $a_n = A\cdot3^n + B\cdot2^n$, and the starting values give $a_n = 3^n - 2^n$.`] ] }
  ] };

  S.elemnt = { main: 'pdfs/elemnt_example_48e3fb.pdf', steps: [
    { t: 'Primes', q: 'Do they ever run out?', s: '1.1–1.2 Prime Factorization; The Sequence of Primes', p: [9, 25], x: [
      [r`Use Euclid’s algorithm to find $\gcd(252,198)$, then write it as $252a + 198b$.`, r`$252 = 198+54$, $198 = 3\cdot54+36$, $54 = 36+18$, $36 = 2\cdot18$. So the gcd is $18$. Working back up, $18 = 4\cdot252 - 5\cdot198$.`],
      [r`Prove that there are infinitely many primes.`, r`Given any finite list of primes, multiply them all and add $1$. The result leaves remainder $1$ on division by every prime in the list, so its prime factors are not in the list. No finite list is complete.`] ] },
    { t: 'Clock arithmetic', q: 'What survives if you only keep the remainder?', s: '2.1 Congruences Modulo n', p: [29, 35], x: [
      [r`Solve $7x \equiv 3 \pmod{19}$.`, r`$7\cdot11 = 77 = 4\cdot19 + 1$, so $11$ undoes multiplying by $7$. Then $x \equiv 33 \equiv 14$. Check: $7\cdot14 = 98 = 95 + 3$.`] ] },
    { t: 'The Chinese remainder theorem', q: 'Can two remainders pin down a number?', s: '2.2 The Chinese Remainder Theorem', p: [36, 38], x: [
      [r`Find a number that leaves remainder $2$ on division by $5$ and $3$ on division by $7$. What are all the others?`, r`$17$, and then every number that differs from $17$ by a multiple of $35$.`] ] },
    { t: 'Enormous powers', q: 'How do you find the last digits of a number too big to write?', s: '2.3–2.5 Inverses and Huge Powers; the Structure of (Z/pZ)*', p: [38, 50], x: [
      [r`Find the remainder when $3^{100}$ is divided by $7$.`, r`By Fermat’s little theorem $3^6 \equiv 1$. Since $100 = 6\cdot16+4$, the answer is $3^4 = 81 \equiv 4$.`] ] },
    { t: 'RSA', q: 'How can you publish the lock and keep the key?', s: '3.3 The RSA Cryptosystem', p: [63, 67], x: [
      [r`Take $p=5$, $q=11$ and public exponent $e=3$. Find the private exponent, then encrypt the message $8$.`, r`$n = 55$ and $\varphi = 40$. We need $3d \equiv 1 \pmod{40}$, so $d = 27$. The encrypted message is $8^3 = 512 \equiv 17 \pmod{55}$. Raising $17$ to the power $27$ brings back $8$.`] ] },
    { t: 'Quadratic reciprocity', q: 'Which numbers are squares, on a clock?', s: '4.1–4.2 The Reciprocity Law; Euler’s Criterion', p: [77, 81], x: [
      [r`Is $5$ a square modulo $29$?`, r`Yes. Since $5 \equiv 1 \pmod 4$, reciprocity says $5$ is a square mod $29$ exactly when $29 \equiv 4$ is a square mod $5$, and $4 = 2^2$. Indeed $11^2 = 121 = 4\cdot29 + 5$.`] ] }
  ] };

  S.set = { main: 'pdfs/set_balanced_a296b4.pdf', steps: [
    { t: 'The trouble with “all”', q: 'Is there a set of all sets?', s: '1–4 Origins; Berry’s and Russell’s Paradoxes', p: [5, 9], x: [
      [r`Let $R$ be the collection of all sets that are not members of themselves. Is $R$ a member of $R$? What do we learn?`, r`If it is, then by its own definition it is not. If it is not, then it is. So no such set can exist. “All the things with property X” does not always describe a set, and that is why set theory needs axioms.`] ] },
    { t: 'Sorting things into classes', q: 'What does “the same” mean?', b: PROOF, s: '11.3–11.4 Equivalence Relations and Partitions', p: [222, 232], x: [
      [r`Say $a \sim b$ when $a - b$ is a whole number. Show this is an equivalence relation on the real numbers, and describe the classes.`, r`$a-a=0$; if $a-b$ is whole so is $b-a$; and $(a-b)+(b-c) = a-c$. Each class is one number together with all its whole-number shifts, so there is one class for each number from $0$ up to but not including $1$. It is a line wound into a circle.`] ] },
    { t: 'Counting the infinite', q: 'Are there more fractions than whole numbers?', b: PROOF, s: '14.1–14.2 Equal Cardinalities; Countable and Uncountable Sets', p: [281, 291], x: [
      [r`Show that the positive fractions can be put in a list.`, r`Put $\frac{m}{n}$ in row $n$, column $m$ of a grid and walk the diagonals, skipping repeats. Each diagonal is finite, so every fraction is reached after finitely many steps.`],
      [r`Show that the real numbers between $0$ and $1$ cannot be.`, r`Take any list of them. Build a number whose $n$th decimal digit is $5$, unless the $n$th number on the list has a $5$ there, in which case use $6$. It differs from every number on the list somewhere, so the list missed it.`] ] },
    { t: 'No biggest infinity', q: 'Is there always something larger?', b: PROOF, s: '14.3 Comparing Cardinalities', p: [292, 295], x: [
      [r`Prove that no function from a set $A$ to its set of subsets $\mathcal P(A)$ reaches everything.`, r`Given $f$, let $B = \{a \in A : a \notin f(a)\}$. If $B = f(b)$ for some $b$, then $b \in B$ exactly when $b \notin B$, which is impossible. So $f$ misses $B$. It is Russell’s paradox again, put to work.`] ] },
    { t: 'Counting past infinity', q: 'What comes after all the whole numbers?', s: '21 Ordinals', p: [36, 38], x: [
      [r`Let $\omega$ be the order type of $0,1,2,\dots$. Explain why $1 + \omega = \omega$, but $\omega + 1 \ne \omega$.`, r`Putting one new thing before the list just shifts everything along, and it still looks like $0,1,2,\dots$. Putting it after the list creates a last element, and $\omega$ does not have one.`] ] },
    { t: 'The axiom of choice', q: 'Can you make infinitely many choices without a rule?', s: '35 Choice', p: [72, 82], x: [
      [r`Suppose $f: A \to B$ is surjective. You want $g: B \to A$ with $f(g(b)) = b$ for all $b$. Where does the axiom of choice come in?`, r`For each $b$ the set of things sent to $b$ is not empty, and $g$ must pick one from each. If there are infinitely many $b$ and no rule for picking, the axiom of choice is what says such a $g$ exists.`] ] }
  ] };

  S.algos = { main: 'pdfs/algorithms_j_erickson.pdf', steps: [
    { t: 'Recursion', q: 'How do you solve a problem by assuming you already can?', s: '1.1–1.4 Reductions, Hanoi, Mergesort', p: [39, 47], x: [
      [r`Moving a tower of $n$ discs takes $T(n) = 2T(n-1)+1$ moves, with $T(0)=0$. Find a formula and prove it.`, r`$T(n) = 2^n - 1$. By induction: $T(0) = 0$, and $2(2^{n-1}-1)+1 = 2^n - 1$.`],
      [r`Mergesort satisfies $T(n) = 2T(n/2) + n$. Roughly how big is $T(n)$, and why?`, r`About $n\log_2 n$. Draw the tree of calls: every level does $n$ work in total, and there are about $\log_2 n$ levels.`] ] },
    { t: 'Trying everything, carefully', q: 'How do you search without missing or repeating?', s: '2.1–2.3 Backtracking and Subset Sum', p: [89, 97], x: [
      [r`Does some subset of $\{8,6,7,5,3,10,9\}$ add up to $15$? Describe a recursive way to decide this for any set and target.`, r`Yes, $8+7$. In general, look at one number. Either it is used, so aim for the target minus that number with the rest, or it is not, so aim for the same target with the rest. The answer is yes if either branch says yes.`] ] },
    { t: 'Dynamic programming', q: 'What if you wrote the answers down?', s: '3.1–3.7 Dynamic Programming; Edit Distance', p: [115, 133], x: [
      [r`Find the fewest single-letter insertions, deletions and swaps for another letter that turn KITTEN into SITTING.`, r`Three: K to S, E to I, and add G. The table that proves it has $7 \times 8$ cells, and each cell needs only its three neighbours.`] ] },
    { t: 'Being greedy', q: 'When is the short-sighted choice the right one?', s: '4.1–4.3 Storing Files, Scheduling Classes', p: [177, 183], x: [
      [r`Classes run at $(1,4)$, $(3,5)$, $(0,6)$, $(5,7)$, $(8,9)$ and $(5,9)$. What is the most you can attend? What rule finds the answer?`, r`Three: $(1,4)$, $(5,7)$, $(8,9)$. Always take the class that finishes first among those you can still reach. Any best timetable can have its first class exchanged for that one without losing anything.`] ] },
    { t: 'Exploring a graph', q: 'In what order do you put on your clothes?', s: '6.2–6.3 Detecting Cycles; Topological Sort', p: [249, 252], x: [
      [r`Tasks have rules of the form “A before B”. When is there an order that satisfies all of them?`, r`Exactly when the rules contain no cycle. If there is a cycle, no order works. If there is none, some task has nothing before it. Do that one, remove it, and repeat. The map you are walking on is sorted this way.`] ] },
    { t: 'Shortest paths', q: 'How does a phone find the quickest way home?', s: '8.6 Best-First: Dijkstra’s Algorithm', p: [302, 306], x: [
      [r`Roads: $s\to a$ costs $4$, $s\to b$ costs $1$, $b\to a$ costs $2$, $a\to t$ costs $1$, $b\to t$ costs $5$. Run Dijkstra’s algorithm from $s$. How far is $t$?`, r`$4$. Settle $b$ at $1$, then $a$ at $3$ by way of $b$, then $t$ at $4$ by way of $a$.`] ] }
  ] };

  S.graph = { main: 'pdfs/graph_balanced_e7a7e8.pdf', steps: [
    { t: 'Degrees', q: 'Why is the number of people who shook an odd number of hands always even?', s: '1.2–1.4 Graphs and Degrees', p: [14, 25], x: [
      [r`Can a graph have five vertices with degrees $3,3,3,2,2$?`, r`No. The degrees add to $13$, but every edge adds $2$ to that total, so it has to be even.`] ] },
    { t: 'Getting around', q: 'Can you cross every bridge exactly once?', s: '2.1–2.4 Paths, Trails, Cycles, Components', p: [31, 39], x: [
      [r`The seven bridges of Königsberg make a graph with degrees $5,3,3,3$. Is there a walk that crosses every bridge exactly once?`, r`No. Every time you pass through a place you use two bridges, so only the start and the end can have odd degree. Here all four do.`] ] },
    { t: 'Trees', q: 'What is the least you need to stay connected?', s: '2.7 Acyclic Graphs and Trees', p: [43, 50], x: [
      [r`Prove that a tree with $n$ vertices has $n-1$ edges.`, r`By induction. One vertex has no edges. A larger tree has a leaf: follow a path until it cannot be extended. Remove the leaf and its one edge. What is left is a tree with $n-1$ vertices, so it has $n-2$ edges. Put the edge back.`] ] },
    { t: 'Cheapest network', q: 'How do you wire up a town for the least money?', s: '3.2–3.5 Spanning Trees and Shortest Paths', p: [53, 66], x: [
      [r`Edges: $AB=1$, $BC=2$, $AC=3$, $CD=4$, $BD=5$. Find the cheapest way to connect everything.`, r`$AB$, $BC$, $CD$, for a total of $7$. Take edges from cheapest to dearest, and skip any that would close a loop.`] ] },
    { t: 'Colouring', q: 'How few exam slots can you get away with?', s: '2.6 Bipartite Graphs; 8.1 Vertex Colouring', p: [149, 151], x: [
      [r`How many colours does a cycle of five vertices need, if neighbours must differ? What about six?`, r`Three for five, two for six. With two colours you must alternate, and that only closes up when the cycle has even length.`] ] },
    { t: 'Flows', q: 'What is the most a network can carry?', s: '7.1–7.4 Maximum Flow, Minimum Cut', p: [131, 140], x: [
      [r`Pipes carry at most: $s\to a$: $3$, $s\to b$: $2$, $a\to b$: $1$, $a\to t$: $2$, $b\to t$: $3$. Find the largest flow from $s$ to $t$, and prove that it is the largest.`, r`$5$: send $3$ to $a$, of which $2$ goes to $t$ and $1$ to $b$; send $2$ to $b$; then $b$ passes on $3$. It cannot be beaten, because the pipes leaving $s$ carry at most $3+2=5$.`] ] }
  ] };

  S.multivar = { main: 'pdfs/multivar_example_446f74.pdf', steps: [
    { t: 'Two ways to multiply arrows', q: 'Why does one give a number and the other an arrow?', s: '2.3–2.4 The Dot Product; The Cross Product', p: [154, 193], x: [
      [r`Find the area of the triangle with corners $(0,0,0)$, $(1,2,0)$ and $(0,1,3)$.`, r`$(1,2,0)\times(0,1,3) = (6,-3,1)$, with length $\sqrt{46}$. The triangle is half the parallelogram: $\frac{\sqrt{46}}{2}$.`] ] },
    { t: 'Slope in two directions', q: 'How do you describe the steepness of a hillside?', s: '4.3–4.4 Partial Derivatives; Tangent Planes', p: [377, 413], x: [
      [r`Find the tangent plane to $z = x^2y + y^3$ at the point where $x=1$, $y=2$.`, r`The height is $10$. The slopes are $2xy = 4$ and $x^2+3y^2 = 13$. So $z = 10 + 4(x-1) + 13(y-2)$.`] ] },
    { t: 'The gradient', q: 'Which way is up?', s: '4.6 Directional Derivatives and the Gradient', p: [430, 445], x: [
      [r`You stand at $(1,2)$ on the surface $z = x^2 + xy$. Which way is steepest, and how steep is it?`, r`$\nabla f = (2x+y,\;x) = (4,1)$. Go in that direction. The slope is its length, $\sqrt{17}$.`] ] },
    { t: 'The best, with strings attached', q: 'What if you cannot go wherever you like?', s: '4.7–4.8 Maxima and Minima; Lagrange Multipliers', p: [446, 478], x: [
      [r`Maximise $xy$ subject to $x + 2y = 8$ with $x,y \ge 0$.`, r`$(y,x) = \lambda(1,2)$ gives $x = 2y$, so $y=2$, $x=4$ and the maximum is $8$. At the best point, the curve $xy = 8$ just touches the line.`] ] },
    { t: 'Adding up over a region', q: 'Why is there an extra r?', s: '5.2–5.3 Double Integrals; Polar Coordinates', p: [509, 553], x: [
      [r`Integrate $e^{-(x^2+y^2)}$ over the disc of radius $1$.`, r`In polar coordinates: $\int_0^{2\pi}\!\int_0^1 e^{-r^2}\,r\,dr\,d\theta = \pi\left(1-\frac1e\right)$. The extra $r$ is there because rings further out are longer.`] ] },
    { t: 'Edges and insides', q: 'How can walking around a field tell you its area?', s: '6.4 Green’s Theorem', p: [719, 744], x: [
      [r`Use Green’s theorem to find the area inside the ellipse $x = a\cos t$, $y = b\sin t$.`, r`Area $= \frac12\oint x\,dy - y\,dx = \frac12\int_0^{2\pi} ab(\cos^2t+\sin^2t)\,dt = \pi ab$.`] ] }
  ] };

  S.de = { main: 'pdfs/differential_equations_j_lebl.pdf', steps: [
    { t: 'Separating', q: 'What does it mean to solve for a whole function?', s: '1.3 Separable Equations', p: [33, 39], x: [
      [r`Solve $y' = xy$ with $y(0) = 2$.`, r`$\frac{dy}{y} = x\,dx$, so $\ln|y| = \frac{x^2}{2} + C$ and $y = 2e^{x^2/2}$. Check it: $y' = 2x\,e^{x^2/2} = xy$.`] ] },
    { t: 'The integrating factor', q: 'What do you multiply by to make it easy?', s: '1.4 Linear Equations', p: [40, 45], x: [
      [r`Solve $y' + 2y = e^{-t}$ with $y(0) = 3$.`, r`Multiply by $e^{2t}$: $(e^{2t}y)' = e^{t}$. So $y = e^{-t} + Ce^{-2t}$, and $y(0)=3$ gives $C = 2$.`] ] },
    { t: 'Springs', q: 'Why do imaginary numbers show up in a swinging door?', s: '2.2 Constant-Coefficient Equations; 2.4 Mechanical Vibrations', p: [84, 103], x: [
      [r`Solve $y'' + 4y' + 5y = 0$ with $y(0)=1$, $y'(0)=0$. What does the motion look like?`, r`$r^2+4r+5=0$ gives $r = -2\pm i$, so $y = e^{-2t}(\cos t + 2\sin t)$. It wants to swing, but it dies away so quickly that you hardly see it.`] ] },
    { t: 'Resonance', q: 'How can a small push break a bridge?', s: '2.6 Forced Oscillations and Resonance', p: [111, 118], x: [
      [r`Find a particular solution of $y'' + 9y = \cos 3t$.`, r`$y = \frac{t}{6}\sin 3t$. The push has the same rhythm as the spring, so the swings grow in proportion to time, without limit.`] ] },
    { t: 'Several things at once', q: 'What do eigenvectors have to do with motion?', s: '3.4–3.5 The Eigenvalue Method; Vector Fields', p: [140, 151], x: [
      [r`Solve $x' = x + 2y$, $\;y' = 2x + y$. What happens near the origin?`, r`The eigenvalues are $3$ with $(1,1)$, and $-1$ with $(1,-1)$. So the solution is $Ae^{3t}(1,1) + Be^{-t}(1,-1)$. It is pulled in along one diagonal and thrown out along the other: a saddle.`] ] },
    { t: 'When you cannot solve it', q: 'What can you still say?', s: '8.1–8.2 Linearization; Stability', p: [351, 363], x: [
      [r`A pendulum obeys $x' = y$, $y' = -\sin x$. Find the points of rest. Which are stable?`, r`$y=0$ and $x = k\pi$. Hanging down, at even $k$, is stable: it swings around that point for ever. Balanced upright, at odd $k$, is a saddle, so the slightest touch and it falls.`] ] }
  ] };

  S.probth = { main: 'pdfs/countprob_balanced_94d9b1.pdf', steps: [
    { t: 'Densities', q: 'If every exact value has chance zero, how does anything happen?', s: '2.2 Continuous Density Functions', p: [63, 82], x: [
      [r`$X$ has density $cx^2$ on $[0,3]$. Find $c$, then $P(X > 2)$.`, r`$\int_0^3 cx^2\,dx = 9c = 1$, so $c = \frac19$. Then $P(X>2) = 1 - \frac{8}{27} = \frac{19}{27}$.`] ] },
    { t: 'The useful few', q: 'Why do the same handful of distributions keep turning up?', s: '5.1–5.2 Important Distributions and Densities', p: [191, 232], x: [
      [r`Calls arrive at random, three an hour on average. What is the chance of a silent hour?`, r`The number of calls is Poisson with mean $3$, so it is $e^{-3} \approx 0.05$.`] ] },
    { t: 'Spread', q: 'How far from average is normal?', s: '6.2 Variance of Discrete Random Variables', p: [265, 275], x: [
      [r`Find the variance of the number of heads in $n$ tosses of a coin that lands heads with chance $p$.`, r`One toss has variance $p - p^2 = p(1-p)$. The tosses are independent, so the variances add: $np(1-p)$.`] ] },
    { t: 'Adding random things', q: 'Why is seven the commonest total on two dice?', s: '7.1–7.2 Sums of Random Variables', p: [293, 312], x: [
      [r`$X$ and $Y$ are independent and uniform on $[0,1]$. What is the density of $X+Y$?`, r`A triangle: $s$ for $0\le s\le1$ and $2-s$ for $1\le s\le2$. Middle totals can be made in more ways.`] ] },
    { t: 'The law of large numbers', q: 'In what sense do things even out?', s: '8.1 The Law of Large Numbers', p: [313, 323], x: [
      [r`Use Chebyshev’s inequality to bound the chance that $1000$ fair tosses give a number of heads at least $50$ away from $500$.`, r`The variance is $250$, so the chance is at most $\frac{250}{50^2} = 0.1$. The truth is much smaller. Chebyshev is crude, but it works for anything that has a variance.`] ] },
    { t: 'The bell curve', q: 'Why does it turn up everywhere?', s: '9.1–9.2 The Central Limit Theorem', p: [333, 363], x: [
      [r`Estimate the chance of at least $220$ heads in $400$ fair tosses.`, r`The mean is $200$ and the standard deviation $10$. Going from $219.5$ gives $z = 1.95$, so about $0.026$.`] ] }
  ] };
}).call(typeof window !== 'undefined' ? window : globalThis, String.raw);
