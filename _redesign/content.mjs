// Text and link labels follow the published pages, including their original spelling.
import {config, escape} from './config.mjs';
export const email = config.site.email;
export const scholar = escape(config.links.google_scholar);
const bailey = '<a href="https://sites.google.com/mit.edu/bailey-flanigan/home">Bailey Flanigan</a>';
const rafael = '<a href="https://raf.prof/">Rafael Frongillo</a>';
export const bio = [
  'I am a Ph. D. student at MIT EECS. My research interests are in theoretical computer science, primarily in computational social choice theory, mathematical democracy, politics, AI safety, and more broadly, algorithmic game theory. I like to center my work at the intersection of theory and practice. I also have interests in algorithms and complexity.',
  `I am very fortunate to be advised by ${bailey}, and I am supported by the NSF Graduate Research Fellowship and the MIT EECS Great Educators Fellowship.`,
  `Previously, I completed my undergraduate studies in mathematics and computer science on a Boettcher Scholarship at the University of Colorado Boulder. There, I was advised by ${rafael} and <a href="https://home.cs.colorado.edu/~hbennett/">Huck Bennett</a>. My senior thesis was advised by ${bailey} and titled “In Randomness we Trust: Tradeoffs in Sortition.”`
];

export const invitation = `If you have classical music suggestions for me, please email <a href="mailto:${config.site.music_email}">${config.site.music_email}</a>.`;

export const news = [
  ['2026-11-03', 'Since August, I’ve been working on a forecast for the 2026 U.S. Congressional Elections! View the forecast <a href="/election-forecast/">here</a>!'],
  ['2026-09-04', 'I will be visiting <a href="https://hpi.de/en/boehmer/team/niclas-boehmer/">Niclas Boehmer</a> at the Hasso Plattner Institute in Potsdam, Germany, from September 29 to October 9. I will also be attending the MIT-HPI AI &amp; Creativity Workshop on October 5 and 6. Please get in touch if you’re in the area!'],
  ['2026-05-18', 'I am very excited to visit <a href="https://dominik-peters.de/">Dominik Peters</a> at LAMSADE at the Université Paris Dauphine - PSL for the month of June! After that, I will be attending <a href="https://ec26.sigecom.org/">EC’26</a> in Rome.'],
  ['2026-04-27', `I defended my undergraduate thesis! I am very thankful to my thesis commitee: ${bailey}, ${rafael}, <a href="https://www.colorado.edu/polisci/people/faculty/joshua-strayhorn">Joshua Strayhorn</a>, and <a href="https://www.bowaggoner.com/">Bo Waggoner</a>.`],
  ['2026-04-12', 'I’m fortunate to be recognized as a <a href="https://www.colorado.edu/cs/four-cs-students-earn-major-national-science-foundation-fellowships">2026 NSF Graduate Research Fellow</a>, and I’m very excited to pursue the research in my proposal titled “Candidates’ Incentives &amp; Voting Rules: Bridging the Gap Between Theory &amp; Practice!”'],
  ['2026-04-03', `I’m excited to start my Ph. D. in Computer Science at MIT EECS in the fall! I am fortunate to be advised by ${bailey}. I’d love to connect with other researchers in the greater-Boston area; please get in touch!`],
  ['2025-10-15', 'I will be attending <a href="https://mathematics-democracy-institute.org/2025-social-choice-conference/">Social Choice: Theory and Computation An Interdisciplinary Conference on Voting, Representation, and Districting</a>, organized by the <a href="https://mathematics-democracy-institute.org/">Institute for Mathematics and Democracy</a> at Wellesley College from October 15 to October 17! I’m excited to both catch up with some friends and meet new people!'],
  ['2025-06-15', `I will be attending <a href="https://ec25.sigecom.org/">EC’25</a> at Stanford from July 6 to July 11! I am very grateful to ${rafael} for supporting my attendance under an NSF REU grant. I’m looking forward to connect with those going!`],
  ['2025-03-31', 'Thanks to the Boettcher Foundation’s Educational Enrichment Grant, I will be attending <a href="https://acm-stoc.org/stoc2025/">STOC’25</a> in Prague, Czechia from June 23 to June 27, 2025. I’m also excited to attend <a href="https://cmmrs.mpi-sws.org/">The Cornell, Maryland, Max Planck Pre-doctoral Research School in Computer Science (CMMRS)</a> in Saarbrücken, Germany from July 27 to August 3, 2025. I appreciate both the Boettcher Foundation and CMMRS for fully funding these opportunities.'],
  ['2024-07-08', `I’ll be giving a talk at the Blockchain and Decentralized Finance workshop at <a href="https://ec24.sigecom.org/">EC’24</a> at Yale on <a href="${config.site.url}/assets/pdf/talks/ec24-defi-workshop-liquidity.pdf">Bhaskara et al. (2023)</a>, joint work with ${rafael} and <a href="https://papireddygari.github.io/">Maneesha Papireddygari</a>.`],
  ['2024-06-28', 'I am honored to receive the Marlene Massaro Pratto and David Pratto Scholarship in Mathematics. This scholarship is awarded annually to exceptional upper level undergraduate Mathematics majors.'],
  ['2023-05-01', `I’ll be starting at the <a href="https://www.colorado.edu/cs-theory/alg-econ">algorithmic economics group</a> at <a href="https://www.colorado.edu/cs-theory/">CU Boulder Theory</a>, seeking to understand liquidity provisioning in automated market makers. I’ll be advised by ${rafael}.`],
  ['2022-05-05', 'I’m honored to have presented on curricular work in cybersecurity I spearheaded at St. Vrain Valley Schools’ Innovation Center to Governor Jared Polis.'],
  ['2022-04-01', 'I am honored to receive the <a href="https://boettcherfoundation.org/scholarships/">Boettcher Scholarship</a>, a full-ride scholarship given to 50 Colorado high school seniors. This scholarship is awarded annually on the basis of superior scholastic ability and intellectual curiosity, evidence of leadership and involvement, service to community and school, and outstanding character.']
];

export const abstract = 'Liquidity provisioning in automated market makers is the practice of recruiting third-party liquidity providers (LPs) to contribute assets to the market in exchange for fees skimmed off of trades. This paper introduces a general framework for liquidity provisioning in cost-function prediction markets. Our most general protocol allows LPs to submit or update an arbitrary cost function that specifies their liquidity over the entire price space. We show that our protocol encapsulates several notions of running market makers in parallel, which we prove to be equivalent. We also recover existing protocols from decentralized finance as special cases. In our protocol, liquidity can be expressed as a matrix-valued function, which we argue is necessary with three or more securities. Due to this inherent multidimensionality, the design of trading fees with more than three securities is nontrivial: we show that natural axioms on the design of these fees are incompatible.';
export const bibtex = `@inproceedings{bhaskara2026general,
  title = {A General Theory of Liquidity Provisioning for Prediction Markets},
  author = {Bhaskara, Adithya and Frongillo, Rafael M. and Lindgren, Elias and Papireddygari, Maneesha},
  booktitle = {{Proceedings of the 27th ACM Conference on Economics and Computation, to appear}},
  series = {EC'26},
  year = {2026},
  location = {Rome, Italy},
  publisher = {Association for Computing Machinery},
  address = {New York, NY, USA},
}`;

const common = ['math', 'theory', 'computer-science'];
export const essays = [
  ['2026-05-24', 'my ph. d. application experience', 'my-phd-application-experience', 'some reflections and takeaways from applying to ph. d. programs.', 13, [...common, 'applications'], 'non-technical'],
  ['2025-08-13', 'my reflections on summer 2025', 'my-reflections-on-summer-2025', "what i've been up to this summer!", 11, common, 'non-technical'],
  ['2024-07-22', "descriptive complexity theory: motivation &amp; fagin's theorem", "descriptive-complexity-theory-motivation-and-fagin's-theorem", 'written for the upper-undergraduate or lower-graduate level.', 1, common, 'technical'],
  ['2024-07-22', 'an introduction to computational complexity theory', 'an-introduction-to-computational-complexity', 'written for the middle-undergraduate level.', 1, common, 'technical']
];
export const lawEssays = [
  ['2026-06-30', "Our Generation's Dred Scott: The Dissents in Trump v. Barbara", 'our-generation-dred-scott', '', 1, ['law'], 'non-technical'],
  ['2026-06-10', 'On the Intersection of the First and Second Amendments after Bruen', 'intersection-first-second-amendments', '', 1, ['law'], 'non-technical'],
  ['2026-06-01', 'introducing "animus curiae"', 'introduce', 'my blog on law, the courts, politics, and democracy', 1, ['law','politics','democracy'], 'non-technical']
];
export const courses = [
  'CSCI 3104: Algorithms. Course Assistant. Spring, 2024, Fall, 2025.',
  'CSCI 3155: Principles of Programming Languages. Course Assistant. Spring, 2025.',
  'MATH 1300: Calculus I. Learning Assistant. Spring, 2023.'
];

export const symphonies = [
  ['Mahler',2], ['Beethoven',9], ['Beethoven',3], ['Mahler',9], ['Mahler',3],
  ['Shostakovich',11], ['Mahler',6], ['Mahler',1], ['Prokofiev',6], ['Tchaikovsky',6],
  ['Berlioz','Symphonie Fantastique'], ['Sibelius',5], ['Mahler',7], ['Shostakovich',10],
  ['Tchaikovsky',5], ['Saint-Saëns',3], ['Mahler',4], ['Mahler',5], ['Bruckner',8],
  ['Copland',3], ['Sibelius',2], ['Rachmaninoff',2], ['Tchaikovsky',4], ['Beethoven',7],
  ['Mahler','Das Lied von der Erde'], ['Dvořák',9], ['Shostakovich',5], ['Brahms',4],
  ['Shostakovich',9], ['Dvořák',8], ['Mendelssohn',4], ['Beethoven',6], ['Dvořák',7],
  ['Beethoven',5], ['Brahms',3], ['Mozart',40], ['Mozart',39], ['Haydn',96],
  ['Mozart',25], ['Haydn',94]
];
