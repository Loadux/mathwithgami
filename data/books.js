/* Which books each topic uses. main: the one the steps follow. more: for when it isn't clicking.
   Every book is a file in pdfs/, so it opens in the site's own reader. */
var BOOKS = {
  arith: { main: { pdf: "pdfs/openstax_prealgebra.pdf", title: "Prealgebra", by: "Marecek & Anthony-Smith (OpenStax)", pages: 1146, mb: 17.6 }, more: [
    { pdf: "pdfs/fracdec_example_940070.pdf", title: "Pre-Algebra I", by: "Illustrative Mathematics", why: "Learn by solving problems, with very little to read.", pages: 637, mb: 23.6 },
    { pdf: "pdfs/arith_concept_02a4b3.pdf", title: "Essays on the Theory of Numbers", by: "Richard Dedekind", why: "For later, or for the curious: what a number is, from first principles.", pages: 78, mb: 0.4 }
  ] },
  prealg: { main: { pdf: "pdfs/openstax_prealgebra.pdf", title: "Prealgebra", by: "Marecek & Anthony-Smith (OpenStax)", pages: 1146, mb: 17.6 }, more: [
    { pdf: "pdfs/fracdec_example_940070.pdf", title: "Pre-Algebra I", by: "Illustrative Mathematics", why: "Ratios and percentages taught entirely through problems you work.", pages: 637, mb: 23.6 },
    { pdf: "pdfs/prealg_example_d49d1d.pdf", title: "Fundamentals of Mathematics", by: "Burzynski & Ellis", why: "Slower, with a worked example beside every rule.", pages: 918, mb: 19.9 }
  ] },
  elemalg: { main: { pdf: "pdfs/elemalg_example_d917a4.pdf", title: "Beginning and Intermediate Algebra", by: "Tyler Wallace", pages: 489, mb: 2.1 }, more: [] },
  geobasics: { main: { pdf: "pdfs/geobasics_example_d4774d.pdf", title: "Elementary College Geometry", by: "Henry Africk", pages: 367, mb: 13.8 }, more: [
    { pdf: "pdfs/geobasics_concept_petrunin.pdf", title: "Euclidean Plane and its Relatives", by: "Anton Petrunin", why: "Geometry rebuilt from axioms, with everything proved. Harder.", pages: 199, mb: 3 }
  ] },
  trig: { main: { pdf: "pdfs/trig_example_cd5380.pdf", title: "Trigonometry", by: "Michael Corral", pages: 180, mb: 1.9 }, more: [
    { pdf: "pdfs/trig_example_9fd9c2.pdf", title: "Elementary Trigonometry", by: "Richard W. Beveridge", why: "Shorter, and always beside a drawn triangle.", pages: 102, mb: 3.3 }
  ] },
  precalc: { main: { pdf: "pdfs/precalc_balanced_cfc8fd.pdf", title: "Active Prelude to Calculus", by: "Matthew Boelkins", pages: 319, mb: 15.5 }, more: [
    { pdf: "pdfs/precalc_example_491fc0.pdf", title: "APEX PreCalculus", by: "Chapman, Herald & Libertini", why: "Straight explanations and solved problems, in place of activities.", pages: 189, mb: 5.5 }
  ] },
  countprob: { main: { pdf: "pdfs/countprob_balanced_94d9b1.pdf", title: "Introduction to Probability", by: "Grinstead & Snell", pages: 518, mb: 2.9 }, more: [
    { pdf: "pdfs/probability_part_ia_d_chua.pdf", title: "Probability", by: "Dexter Chua, after R. Weber", why: "The same ideas at speed, for people who like structure.", pages: 78, mb: 0.5 }
  ] },
  probth: { main: { pdf: "pdfs/countprob_balanced_94d9b1.pdf", title: "Introduction to Probability", by: "Grinstead & Snell", pages: 518, mb: 2.9 }, more: [
    { pdf: "pdfs/probth_concept_b6bf7e.pdf", title: "Probability and Measure", by: "Dexter Chua, after J. Miller", why: "Chance rebuilt on measure theory. For after Real Analysis.", pages: 95, mb: 0.6 },
    { pdf: "pdfs/probability_theory_examples_r_durrett.pdf", title: "Probability: Theory and Examples", by: "Rick Durrett", why: "The graduate standard.", pages: 490, mb: 2.1 }
  ] },
  calculus: { main: { pdf: "pdfs/calculus_balanced_ae533d.pdf", title: "Active Calculus", by: "Boelkins, Austin & Schlicker", pages: 593, mb: 6.9 }, more: [
    { pdf: "pdfs/apex_calculus_single_variable_hartman.pdf", title: "APEX Calculus", by: "Hartman et al.", why: "A worked example beside every rule, and solutions at the back.", pages: 478, mb: 12.5 },
    { pdf: "pdfs/calculus_concept_fbb8c4.pdf", title: "A Course of Pure Mathematics", by: "G. H. Hardy", why: "The classic, with proofs. Old-fashioned and wonderful.", pages: 587, mb: 3.2 }
  ] },
  linalg: { main: { pdf: "pdfs/linalg_balanced_6d98c8.pdf", title: "Linear Algebra", by: "Jim Hefferon", pages: 525, mb: 7.3 }, more: [
    { pdf: "pdfs/linalg_example_a8b872.pdf", title: "Answers to the exercises", by: "Jim Hefferon", why: "Full solutions to every exercise in the main book.", pages: 404, mb: 1.7 },
    { pdf: "pdfs/linalg_concept_f92187.pdf", title: "Linear Algebra Done Wrong", by: "Sergei Treil", why: "More abstract and quicker. Good once you have met the ideas.", pages: 284, mb: 3.5 }
  ] },
  proofs: { main: { pdf: "pdfs/book_of_proof_r_hammack.pdf", title: "Book of Proof", by: "Richard Hammack", pages: 380, mb: 1.8 }, more: [] },
  stats: { main: { pdf: "pdfs/openintro_statistics_4e.pdf", title: "OpenIntro Statistics", by: "Diez, Çetinkaya-Rundel & Barr", pages: 422, mb: 19.7 }, more: [
    { pdf: "pdfs/stats_example_1d9085.pdf", title: "Introductory Statistics", by: "OpenStax", why: "Longer and gentler, with every calculation shown.", pages: 863, mb: 7.4 },
    { pdf: "pdfs/stats_concept_fbb639.pdf", title: "Statistics", by: "Dexter Chua, after D. Spiegelhalter", why: "The mathematics underneath. Needs probability theory.", pages: 53, mb: 0.5 }
  ] },
  game: { main: { pdf: "pdfs/game_balanced_c8aaf9.pdf", title: "Game Theory", by: "Giacomo Bonanno", pages: 634, mb: 4 }, more: [
    { pdf: "pdfs/game_concept_d93057.pdf", title: "Graduate Game Theory", by: "Omer Tamuz", why: "Short and proof-based.", pages: 100, mb: 0.6 },
    { pdf: "pdfs/game_balanced_43877a.pdf", title: "Lecture Notes on Game Theory", by: "Tilman Börgers", why: "The rigorous version.", pages: 137, mb: 1 }
  ] },
  enumcomb: { main: { pdf: "pdfs/enumcomb_example_4d1a2a.pdf", title: "Counting Rocks!", by: "Henry Adams et al.", pages: 220, mb: 9.1 }, more: [
    { pdf: "pdfs/enumcomb_balanced_5bf927.pdf", title: "generatingfunctionology", by: "Herbert S. Wilf", why: "A whole book on the last step here, and a joy to read.", pages: 231, mb: 1.2 },
    { pdf: "pdfs/enumcomb_balanced_358227.pdf", title: "Enumerative Combinatorics", by: "Anna de Mier", why: "Compact lecture notes.", pages: 47, mb: 0.3 }
  ] },
  elemnt: { main: { pdf: "pdfs/elemnt_example_48e3fb.pdf", title: "Elementary Number Theory", by: "William Stein", pages: 172, mb: 2.6 }, more: [
    { pdf: "pdfs/elemnt_balanced_974d7c.pdf", title: "A Computational Introduction to Number Theory and Algebra", by: "Victor Shoup", why: "Slower and longer, with an algorithm for everything.", pages: 598, mb: 3.5 },
    { pdf: "pdfs/elemnt_concept_5294a7.pdf", title: "Number Theory", by: "Zhiyuan Bai", why: "Forty pages of theorems, for revision.", pages: 41, mb: 0.4 }
  ] },
  set: { main: { pdf: "pdfs/set_balanced_a296b4.pdf", title: "Classical Set Theory", by: "Taras Banakh", pages: 194, mb: 1.2 }, more: [
    { pdf: "pdfs/set_concept_5a4c7f.pdf", title: "Set Theory", by: "Andreas Lietz", why: "Goes further, into independence.", pages: 110, mb: 0.8 }
  ] },
  algos: { main: { pdf: "pdfs/algorithms_j_erickson.pdf", title: "Algorithms", by: "Jeff Erickson", pages: 472, mb: 23.9 }, more: [
    { pdf: "pdfs/open_data_structures_p_morin.pdf", title: "Open Data Structures", by: "Pat Morin", why: "The other half of the subject: how to store things.", pages: 326, mb: 1.4 }
  ] },
  graph: { main: { pdf: "pdfs/graph_balanced_e7a7e8.pdf", title: "Graph Theory", by: "Christopher Griffin", pages: 182, mb: 4.4 }, more: [
    { pdf: "pdfs/graph_theory_r_diestel.pdf", title: "Graph Theory", by: "Reinhard Diestel", why: "The standard graduate text.", pages: 422, mb: 2.8 }
  ] },
  multivar: { main: { pdf: "pdfs/multivar_example_446f74.pdf", title: "Calculus, Volume 3", by: "OpenStax", pages: 1023, mb: 16.7 }, more: [
    { pdf: "pdfs/multivar_concept_e1589a.pdf", title: "Multivariable Calculus", by: "Jerry Shurman", why: "The same calculus with the proofs kept in.", pages: 523, mb: 6.5 },
    { pdf: "pdfs/multivar_concept_4616e3.pdf", title: "Vector Calculus", by: "Dexter Chua, after B. Allanach", why: "Eighty quick pages on Green, Stokes and divergence.", pages: 84, mb: 0.5 }
  ] },
  de: { main: { pdf: "pdfs/differential_equations_j_lebl.pdf", title: "Notes on Diffy Qs", by: "Jiří Lebl", pages: 466, mb: 3.9 }, more: [] },
  group: { main: { pdf: "pdfs/abstract_algebra_t_judson.pdf", title: "Abstract Algebra: Theory and Applications", by: "Thomas Judson", pages: 503, mb: 2.1 }, more: [
    { pdf: "pdfs/group_example_69d265.pdf", title: "Group Theory Exercises and Solutions", by: "Mahmut Kuzucuoğlu", why: "Nothing but problems, solved in full.", pages: 79, mb: 0.5 },
    { pdf: "pdfs/group_theory_j_s_milne.pdf", title: "Group Theory", by: "J. S. Milne", why: "Terse and complete.", pages: 139, mb: 1.6 },
    { pdf: "pdfs/group_example_0534c8.pdf", title: "Lecture Notes on Group Theory", by: "Kevin Zhou", why: "For people who came from physics.", pages: 130, mb: 2 }
  ] },
  ring: { main: { pdf: "pdfs/abstract_algebra_t_judson.pdf", title: "Abstract Algebra: Theory and Applications", by: "Thomas Judson", pages: 503, mb: 2.1 }, more: [
    { pdf: "pdfs/ring_balanced_cf9ef5.pdf", title: "An Introduction to the Algebra of Rings and Fields", by: "Darij Grinberg", why: "Much more detail at every step.", pages: 502, mb: 2.2 },
    { pdf: "pdfs/ring_balanced_99baf5.pdf", title: "Rings and Modules", by: "Kevin McGerty", why: "Goes on to modules.", pages: 71, mb: 0.4 }
  ] },
  logic: { main: { pdf: "pdfs/logic_example_afb3e7.pdf", title: "A Friendly Introduction to Mathematical Logic", by: "Leary & Kristiansen", pages: 142, mb: 15 }, more: [
    { pdf: "pdfs/logic_concept_ff7e0b.pdf", title: "Logic", by: "Dexter Chua, after T. E. Forster", why: "Fast and formal.", pages: 62, mb: 0.5 }
  ] },
  crypto: { main: { pdf: "pdfs/crypto_balanced_b78712.pdf", title: "A Graduate Course in Applied Cryptography", by: "Boneh & Shoup", pages: 1130, mb: 8.7 }, more: [
    { pdf: "pdfs/crypto_concept_c258d6.pdf", title: "Cryptography", by: "Luca Trevisan", why: "Shorter, and all theory.", pages: 154, mb: 0.8 }
  ] },
  real: { main: { pdf: "pdfs/basic_analysis_j_lebl.pdf", title: "Basic Analysis", by: "Jiří Lebl", pages: 312, mb: 1.9 }, more: [
    { pdf: "pdfs/real_concept_e71678.pdf", title: "Introduction to Real Analysis", by: "William F. Trench", why: "Longer explanations of the same proofs.", pages: 586, mb: 3.5 },
    { pdf: "pdfs/real_example_ac8f10.pdf", title: "A ProblemText in Advanced Calculus", by: "John M. Erdman", why: "You prove everything yourself, in small steps.", pages: 377, mb: 2.6 }
  ] },
  pde: { main: { pdf: "pdfs/pde_v_ivrii.pdf", title: "Partial Differential Equations", by: "Victor Ivrii", pages: 415, mb: 4.4 }, more: [
    { pdf: "pdfs/partial_differential_equations_j_hunter.pdf", title: "Notes on Partial Differential Equations", by: "John K. Hunter", why: "The modern theory. For after measure theory.", pages: 242, mb: 1.5 }
  ] },
  numerical: { main: { pdf: "pdfs/tea_time_numerical_analysis_brin.pdf", title: "Tea Time Numerical Analysis", by: "Leon Q. Brin", pages: 375, mb: 6.3 }, more: [
    { pdf: "pdfs/introduction_to_numerical_analysis_d_levy.pdf", title: "Introduction to Numerical Analysis", by: "Doron Levy", why: "More theory, less code.", pages: 128, mb: 2.3 }
  ] },
  markov: { main: { pdf: "pdfs/markov_chains_mixing_times_levin_peres.pdf", title: "Markov Chains and Mixing Times", by: "Levin, Peres & Wilmer", pages: 461, mb: 4.6 }, more: [
    { pdf: "pdfs/markov_example_ac098d.pdf", title: "One Hundred Solved Exercises", by: "Takis Konstantopoulos", why: "A hundred problems, all worked.", pages: 74, mb: 0.6 },
    { pdf: "pdfs/markov_concept_fdb00e.pdf", title: "Markov Chains", by: "Dexter Chua, after G. R. Grimmett", why: "The theory in forty pages.", pages: 42, mb: 0.4 }
  ] },
  pointset: { main: { pdf: "pdfs/general_topology_p_clark.pdf", title: "General Topology", by: "Pete L. Clark", pages: 315, mb: 1.8 }, more: [
    { pdf: "pdfs/pointset_example_e7bf32.pdf", title: "Solutions to Exercises", by: "Reinhard Schultz", why: "A course’s worth of solved problems.", pages: 107, mb: 2.8 }
  ] },
  measure: { main: { pdf: "pdfs/measure_integration_real_analysis_s_axler.pdf", title: "Measure, Integration & Real Analysis", by: "Sheldon Axler", pages: 426, mb: 3.4 }, more: [
    { pdf: "pdfs/measure_example_2d2db6.pdf", title: "Measure Theory and Integration", by: "Gane Samb Lo", why: "Very long, and every exercise is solved.", pages: 726, mb: 2.8 },
    { pdf: "pdfs/measure_concept_d34608.pdf", title: "Measure Theory", by: "John K. Hunter", why: "Ninety pages, for reference.", pages: 93, mb: 0.6 }
  ] },
  complex: { main: { pdf: "pdfs/complex_example_a49b7f.pdf", title: "A First Course in Complex Analysis", by: "Beck, Marchesi, Pixton & Sabalka", pages: 173, mb: 1.8 }, more: [
    { pdf: "pdfs/complex_example_9fa91f.pdf", title: "Complex Analysis: A Visual Introduction", by: "Juan Carlos Ponce Campuzano", why: "Built around pictures.", pages: 113, mb: 8.9 },
    { pdf: "pdfs/complex_concept_ecb691.pdf", title: "Complex Analysis", by: "Dexter Chua, after I. Smith", why: "Quick and formal.", pages: 71, mb: 0.5 }
  ] },
  fourier: { main: { pdf: "pdfs/fourier_balanced_f73ce6.pdf", title: "Fourier Analysis Notes", by: "Peter Woit", pages: 79, mb: 0.5 }, more: [
    { pdf: "pdfs/fourier_concept_3846de.pdf", title: "Classical Fourier Analysis", by: "Monica Visan", why: "What comes next. Needs measure theory.", pages: 105, mb: 0.6 }
  ] },
  galois: { main: { pdf: "pdfs/galois_balanced_abdcfb.pdf", title: "Galois Theory", by: "Tom Leinster", pages: 152, mb: 1.9 }, more: [
    { pdf: "pdfs/fields_and_galois_theory_j_s_milne.pdf", title: "Fields and Galois Theory", by: "J. S. Milne", why: "Terse, and goes further.", pages: 144, mb: 1.8 }
  ] },
  diffgeo: { main: { pdf: "pdfs/differential_geometry_elastic_curves_pinkall_gross.pdf", title: "Differential Geometry", by: "Pinkall & Gross", pages: 204, mb: 7 }, more: [
    { pdf: "pdfs/diffgeo_example_9e9cd5.pdf", title: "Exercises with Solutions", by: "J. C. Felipe-Navarro", why: "Curves and surfaces, all worked by hand.", pages: 55, mb: 1.5 },
    { pdf: "pdfs/diffgeo_concept_3d0cad.pdf", title: "Differential Geometry", by: "Dexter Chua, after J. A. Ross", why: "Smooth manifolds. What comes after this.", pages: 88, mb: 0.6 }
  ] },
  contopt: { main: { pdf: "pdfs/linear_programming_c_griffin.pdf", title: "Linear Programming: Penn State Math 484 Lecture Notes", by: "Christopher Griffin", pages: 167, mb: 2.1 }, more: [] },
  info: { main: { pdf: "pdfs/information_theory_d_mackay.pdf", title: "Information Theory, Inference, and Learning Algorithms", by: "David MacKay", pages: 640, mb: 11.1 }, more: [] },
  comput: { main: { pdf: "pdfs/models_of_computation_erickson.pdf", title: "Models of Computation", by: "Jeff Erickson", pages: 155, mb: 3.9 }, more: [
    { pdf: "pdfs/algorithms_j_erickson.pdf", title: "Algorithms", by: "Jeff Erickson", why: "The last two steps come from its chapter on NP-hardness.", pages: 472, mb: 23.9 }
  ] },
  noneuclid: { main: { pdf: "pdfs/geometry_cosmic_topology_m_hitchman.pdf", title: "Geometry with an Introduction to Cosmic Topology", by: "Michael Hitchman", pages: 238, mb: 2.5 }, more: [] },
  dyn: { main: { pdf: "pdfs/dynamical_systems_s_sternberg.pdf", title: "Dynamical Systems", by: "Shlomo Sternberg", pages: 151, mb: 1.0 }, more: [] },
  rep: { main: { pdf: "pdfs/representation_theory_p_etingof.pdf", title: "Introduction to Representation Theory", by: "Pavel Etingof and others", pages: 108, mb: 0.8 }, more: [] },
  commalg: { main: { pdf: "pdfs/commutative_algebra_a_gathmann.pdf", title: "Commutative Algebra", by: "Andreas Gathmann", pages: 131, mb: 1.0 }, more: [
    { pdf: "pdfs/commutative_algebra_altman_kleiman.pdf", title: "A Term of Commutative Algebra", by: "Allen Altman and Steven Kleiman", why: "Tidier and faster, with a great many exercises.", pages: 266, mb: 1.4 }
  ] },
  func: { main: { pdf: "pdfs/measure_integration_real_analysis_s_axler.pdf", title: "Measure, Integration & Real Analysis", by: "Sheldon Axler", pages: 426, mb: 3.4 }, more: [] },
  manifold: { main: { pdf: "pdfs/smooth_manifolds_c_gorodski.pdf", title: "Notes on Smooth Manifolds", by: "Claudio Gorodski", pages: 142, mb: 0.9 }, more: [] },
  algnt: { main: { pdf: "pdfs/algebraic_number_theory_j_s_milne.pdf", title: "Algebraic Number Theory", by: "J. S. Milne", pages: 166, mb: 1.2 }, more: [] },
  algtop: { main: { pdf: "pdfs/algebraic_topology_a_hatcher.pdf", title: "Algebraic Topology", by: "Allen Hatcher", pages: 560, mb: 7.7 }, more: [] },
  lie: { main: { pdf: "pdfs/lie_groups_lie_algebras_kirillov.pdf", title: "Introduction to Lie Groups and Lie Algebras", by: "Alexander Kirillov, Jr.", pages: 177, mb: 1.4 }, more: [] },
  alggeo: { main: { pdf: "pdfs/algebraic_geometry_j_s_milne.pdf", title: "Algebraic Geometry", by: "J. S. Milne", pages: 231, mb: 2.7 }, more: [] },
  ant: { main: { pdf: "pdfs/analytic_number_theory_t_bloom.pdf", title: "Analytic Number Theory", by: "Thomas F. Bloom", pages: 48, mb: 0.4 }, more: [] },
  brownian: { main: { pdf: "pdfs/brownian_motion_morters_peres.pdf", title: "Brownian Motion", by: "Peter Mörters and Yuval Peres", pages: 413, mb: 7.2 }, more: [] },
  stoch: { main: { pdf: "pdfs/stochastic_calculus_r_van_handel.pdf", title: "Stochastic Calculus, Filtering, and Stochastic Control", by: "Ramon van Handel", pages: 265, mb: 2.9 }, more: [] },
  riem: { main: { pdf: "pdfs/riemannian_geometry_s_gudmundsson.pdf", title: "An Introduction to Riemannian Geometry", by: "Sigmundur Gudmundsson", pages: 159, mb: 0.8 }, more: [] },
  sobolev: { main: { pdf: "pdfs/partial_differential_equations_j_hunter.pdf", title: "Notes on Partial Differential Equations", by: "John K. Hunter", pages: 242, mb: 1.5 }, more: [] },
  ergo: { main: { pdf: "pdfs/ergodic_theory_o_sarig.pdf", title: "Lecture Notes on Ergodic Theory", by: "Omri Sarig", pages: 153, mb: 1.3 }, more: [] },
  ellip: { main: { pdf: "pdfs/elliptic_curves_t_fisher.pdf", title: "Elliptic Curves", by: "Tom Fisher, notes by Leonard Tomczak", pages: 53, mb: 0.5 }, more: [{ pdf: "pdfs/elliptic_curves_t_kramer.pdf", title: "Lectures on Elliptic Curves", by: "Thomas Krämer", why: "The side with complex numbers and doughnuts.", pages: 77, mb: 3.3 }] },
  cat: { main: { pdf: "pdfs/category_theory_t_leinster.pdf", title: "Basic Category Theory", by: "Tom Leinster", pages: 191, mb: 1.2 }, more: [{ pdf: "pdfs/category_theory_in_context_e_riehl.pdf", title: "Category Theory in Context", by: "Emily Riehl", why: "Goes further, with examples from all over mathematics.", pages: 296, mb: 1.5 }] },
  model: { main: { pdf: "pdfs/model_theory_weiss_dmello.pdf", title: "Fundamentals of Model Theory", by: "William Weiss & Cherie D’Mello", pages: 64, mb: 0.5 }, more: [{ pdf: "pdfs/forcing_t_chow.pdf", title: "A Beginner’s Guide to Forcing", by: "Timothy Chow", why: "What forcing is for, before how it works.", pages: 16, mb: 0.2 }, { pdf: "pdfs/forcing_a_shani.pdf", title: "An Introduction to Forcing", by: "Assaf Shani", why: "How it works, step by step.", pages: 44, mb: 0.7 }] },
  learn: { main: { pdf: "pdfs/foundations_of_machine_learning_m_mohri.pdf", title: "Foundations of Machine Learning", by: "Mohri, Rostamizadeh & Talwalkar", pages: 505, mb: 5.9 }, more: [{ pdf: "pdfs/patterns_predictions_actions_hardt_recht.pdf", title: "Patterns, Predictions, and Actions", by: "Moritz Hardt & Benjamin Recht", why: "The same ideas told as a story, with history and data.", pages: 309, mb: 1.9 }] }
};
if (typeof module !== 'undefined') module.exports = BOOKS;
