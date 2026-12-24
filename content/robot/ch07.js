// Robotics, chapter 7: trajectory generation and motion planning (7.1–7.4; later lessons in ch07-b.js to ch07-d.js). Views in ch07.viz.js, models in ch07a.model.shared.js.
import { scalingViz, trapezoidViz, viaViz, phaseViz } from './ch07.viz.js';

const MR = 'https://hades.mech.northwestern.edu/images/7/7f/MR.pdf';
const BOOK = (part) => `Lynch & Park 2017, Modern Robotics (May 2017 preprint), ${part}`;

export default {
  collection: 'robot', chapter: 7,
  title: 'Trajectory generation and motion planning',
  summary: String.raw`A trajectory is a path plus a timing law. The first lessons fix the path and choose the timing: smooth polynomials, speed profiles that use the motors’ limits, curves through given points, the fastest timing a real arm allows, and the bell-shaped speeds of a reaching hand. The rest of the chapter looks for the path itself. Obstacles become forbidden regions in the space of joint angles, and a robot becomes a point that must go round them. Finding a way is provably hard in general. In practice it is done by search on grids and graphs, by sliding down artificial potentials, by random sampling with roadmaps and growing trees, or by bending a first guess until it is short and clear. The lessons show where these methods fail, and which guarantees are proved and under what conditions. The last one reads a paper of 1983 in which the robot shrinks to a point.`,
  items: [
    {
      num: '7.1', kind: 'Method', name: 'Cubic and quintic time scaling',
      deps: ['robot-3.3'], see: ['robot-7.2', 'robot-7.5', 'mech-1.1', 'mech-4.10', 'num-5.4'], tags: ['trajectory', 'time scaling', 'jerk'],
      refs: ['Lynch–Park §9.2', 'Siciliano ch. 4 (syllabus guide; not read for this page)', BOOK('§9.2.2.1, pp. 329–331')],
      links: { 'Modern Robotics (free preprint)': MR },
      statement: String.raw`A joint is to turn from $\theta_0$ by an angle $D$ in a time $T$. Write the motion as a path and a timing law $s$:
$$\theta(t)=\theta_0+D\,s(u),\quad u=t/T,$$
where $s$ runs from 0 to 1. The only cubic at rest at both ends is
$$s=3u^2-2u^3.$$
Its peak speed is $\tfrac32\,D/T$ and its peak acceleration $6\,D/T^2$, reached at the very start and end. So the acceleration jumps there. The only quintic with zero speed **and** zero acceleration at both ends is
$$s=10u^3-15u^4+6u^5.$$
Its peak speed is $\tfrac{15}8\,D/T$, its peak acceleration $\tfrac{10}{\sqrt3}\,D/T^2\approx5.77\,D/T^2$.`,
      idea: String.raw`Count the conditions. Place and speed at two ends make four, and a cubic has four coefficients. Acceleration adds two more, so a polynomial of degree five is needed. In both cases the linear equations have exactly one solution.
**Jerk** is the rate of change of the acceleration. For the cubic it is $-12\,D/T^3$ inside, but at each end the acceleration jumps by $6\,D/T^2$ in no time. That is an infinite jerk for an instant, an impulse. The quintic’s jerk stays finite. It is not zero at the ends, though: it starts and stops at $60\,D/T^3$.
**Which law is quicker?** Under a speed limit $V$ and an acceleration limit $A$ a law with peak factors $p$ and $q$ needs
$$T=\max\!\Bigl(\frac{pD}V,\sqrt{\frac{qD}A}\Bigr).$$
When acceleration binds, the quintic wins by a little (5.77 against 6). When speed binds, it loses (1.875 against 1.5). The two are equal at $D=\tfrac{128}{75}\,V^2/A$.`,
      caption: String.raw`**One move:** the blue hand follows the cubic, the orange one the quintic, both in the same time. The dots show where each hand is after every twelfth of the time. Halve the time: speeds double, accelerations grow four times, jerks eight times. The blue arrows are impulses; their height has no scale. **Against the limits:** now each law gets its own shortest time. Make the turn smaller until the quintic wins, then raise the acceleration limit and it loses again. **A springy tool:** the hand carries an elastic tool that can swing. Try 1.43 own swings: the cubic, with its jumps, leaves almost nothing, and the quintic leaves a clear swing. Then try 3 or more: in most cases, though not in all, the smoother law is calmer.`,
      scope: String.raw`Both laws suit moves from rest to rest with one motor or along one straight line in joint space. They are not the fastest: under constant limits the profile of lesson 7.2 is faster. The source says that the infinite jerk of the cubic *may* cause vibration. It does not say how much.
**The springy tool is our own model**, not a measurement: a light tool on a spring without damping, fixed to a hand that follows the plan exactly. After the stop it swings on for ever; a real one dies away. “Smoother” here means that the acceleration has no jump. It does not mean less swing for every tool: in this model the cubic leaves less for all slower tools (below 1.63 own swings), and again in narrow windows, the last on this chart near 7.5. For stiffer tools the envelope of the leftover swing falls like $12/w^2$ for the cubic and $120/w^3$ for the quintic, with $w=2\pi\times$ (own swings during the move).
Lesson 7.5 meets the same quintic again, as the smoothest reach of a hand. Going on, a polynomial of degree seven also makes the jerk zero at the ends. Its peaks are higher: $2.19\,D/T$ and $7.51\,D/T^2$.`,
      viz: scalingViz,
    },
    {
      num: '7.2', kind: 'Method', name: 'Trapezoidal velocity profiles',
      deps: ['robot-7.1'], see: ['robot-7.4', 'robot-6.7', 'mech-1.1'], tags: ['trajectory', 'bang-bang', 'synchronised joints'],
      refs: ['Lynch–Park §9.2', BOOK('§9.2.2.2–9.2.2.3, pp. 331–333')],
      links: { 'Modern Robotics (free preprint)': MR },
      statement: String.raw`A joint turns by $D>0$ from rest to rest. Its speed may not exceed $V$, nor its acceleration $A$ in size. The fastest motion accelerates at $A$, coasts, and brakes at $A$. It coasts only if there is room to reach $V$:
$$\frac{V^2}A< D.$$
Then the speed profile is a **trapezoid** and
$$T=\frac DV+\frac VA.$$
Otherwise it is a **triangle** with peak speed $\sqrt{AD}$ and
$$T=2\sqrt{D/A}.$$
At equality the two agree. For several joints on a straight line in joint space, one common law $s(t)$ from 0 to 1 must obey
$$\begin{aligned}\dot s&\le\min_i\frac{V_i}{|D_i|},\\ |\ddot s|&\le\min_i\frac{A_i}{|D_i|},\end{aligned}$$
where joints with $D_i=0$ are left out.`,
      idea: String.raw`**Why nothing is faster.** Starting from rest, the speed at time $t$ is at most $At$. To be at rest at time $T$ it is at most $A(T-t)$. And it is at most $V$. The profile takes the smallest of the three at every moment, so no permitted motion covers more in the time $T$. The largest turn possible in a time grows with that time, so the time cannot be shortened.
**What makes a triangle?** A short move, a high speed limit or a low acceleration limit. Lowering the speed limit does the opposite: it lengthens the coast.
**Two joints.** One joint may set the common speed and the other the common acceleration. Then the straight line takes longer than either joint alone. If you only match the finishing times, the joints pass through other pairs of angles, and the path bends.`,
      caption: String.raw`**One joint:** the gold dot on the right shows which side of the edge you are on. Lower the speed limit: the coast grows. Raise it, or shorten the turn, until the coast is gone. Then allow less time: the green profile is the best that fits, and it falls short. **Two joints in step:** start with each joint at its own best and look at the bent path. “Finish together” bends it less, but still bends it. “One common law” makes it straight. With the unequal joints the speed is set by joint 2 and the acceleration by joint 1, so the line costs 9 ms more than the slowest joint alone. **Limit the jerk too:** the corners become round and the move takes longer. Lower the jerk limit until stages disappear.`,
      scope: String.raw`The proof needs constant limits that are the same for speeding up and braking. The torque limits of a real arm are not of that kind: what a joint can do depends on posture and speed (lesson 7.4). The trapezoid also still has jumps of the acceleration; a jerk limit $J$ removes them.
**S-curves.** The source describes the seven stages. The formulas for all cases are our own algebra. If all seven stages exist, that is if $V\ge A^2/J$ and $D\ge V(V/A+A/J)$, then $T=D/V+V/A+A/J$.
**Joint limits of the examples (ours).** “Both alike”: 60 °/s and 120 °/s² for each joint. “One slow, one sluggish”: 90 °/s and 60 °/s² for joint 1, 30 °/s and 120 °/s² for joint 2. With turns of 90° and 40° the unequal joints need 2.449 s and 1.583 s alone and 2.458 s on the straight line. “Straight” means straight in the plane of joint angles. The hand of the arm still moves on a curve.
In “finish together” each joint keeps its own acceleration limit and only cruises more slowly. Other choices are possible.`,
      viz: trapezoidViz,
    },
    {
      num: '7.3', kind: 'Method', name: 'Via points and spline trajectories',
      deps: ['robot-7.1'], see: ['robot-7.17', 'num-5.2', 'num-5.3', 'num-5.4', 'num-5.7', 'num-5.6'], tags: ['trajectory', 'cubic Hermite', 'splines', 'locality'],
      refs: ['Lynch–Park §9.3', BOOK('§9.3, pp. 334–336, and §9.5'), 'de Boor 2000, course notes on piecewise cubic interpolation, eq. 7'],
      links: { 'Modern Robotics (free preprint)': MR, 'de Boor’s notes': 'https://pages.cs.wisc.edu/~deboor/412/pc.pdf' },
      statement: String.raw`A robot must be at the points $b_0,\dots,b_n$ at the times $t_0<\dots<t_n$. Give each point also a velocity $v_j$. Between two neighbours, with $h=t_{j+1}-t_j$, $d=b_{j+1}-b_j$ and $\tau=t-t_j$, exactly one cubic fits:
$$\begin{gathered}b_j+v_j\tau+a_2\tau^2+a_3\tau^3,\\ a_2=\frac{3d-(2v_j+v_{j+1})h}{h^2},\\ a_3=\frac{(v_j+v_{j+1})h-2d}{h^3}.\end{gathered}$$
The velocity is then continuous; the acceleration in general jumps at the points. It is continuous exactly if the velocities solve, at every inner point,
$$\begin{aligned}&h_jv_{j-1}+h_{j-1}v_{j+1}\\&\quad+2(h_{j-1}+h_j)v_j\\&=3\Bigl(h_{j-1}\frac{d_j}{h_j}+h_j\frac{d_{j-1}}{h_{j-1}}\Bigr).\end{aligned}$$
With two end conditions this gives a **cubic spline**.`,
      idea: String.raw`Each cubic has four coefficients and four conditions: place and velocity at both ends. So a piece knows nothing beyond its two points. How far a change travels depends only on **how the velocities are chosen**.
(a) Velocities chosen once and kept: a moved inner point changes 2 pieces.
(b) Velocities estimated from the two neighbours: the neighbours’ velocities change too, so 4 pieces change.
(c) A spline ties all velocities together in one system of equations. In general every piece changes. For equal times the effect shrinks by a factor near $2-\sqrt3\approx0.27$ from point to point, with alternating sign.
Smooth acceleration is paid for with locality. There is a way between: pieces of degree five with chosen accelerations at the points are smooth **and** local, but somebody must choose those accelerations.`,
      caption: String.raw`**Move a point:** drag any point, or pick one and use the buttons. Orange pieces have changed. The grid gives the largest change of every piece under all three rules, and your rule is outlined. With one of the points 3, 4 or 5 moved, count along the rows: two, four, six. Choose each rule and see its path. **Turn an arrow:** the four points and their times stay as they are, and only the velocities at B and C change. The path changes its whole shape, and the acceleration jumps (red). Then press “arrows from the spline”: the jumps go. **From rest to rest:** the natural spline has no acceleration at the ends, but it would have to start at speed. Choose the spline that is at rest at the ends, then the neighbour rule, and compare the three curves.`,
      scope: String.raw`The number of changed pieces holds for one moved inner point that is not next to an end; near the ends fewer pieces are left. “In general” matters for the spline: single pieces can stay as they are by coincidence.
**A natural spline is not a motion from rest to rest.** Its zero end condition is on the acceleration. It has the least integral of squared acceleration of all smooth curves through the points at these times (lesson num-5.4), and it buys this with a running start. For an arm that stands still first, use the other spline. That one starts with a sudden acceleration, as the cubic of 7.1 does.
The square with its times and first arrows is the example of the textbook (p. 335), which gives no units; metres and seconds are ours. The other points are invented. Path and time are not separated here: the arrows carry both direction and speed. No limit of speed, torque or reach is checked, and nothing keeps the curve between the points away from an obstacle; lesson 7.17 bends a path for that purpose. A B-spline used the other way round stays inside the convex hull of its control points, but need not pass through them.`,
      viz: viaViz,
    },
    {
      num: '7.4', kind: 'Method', name: 'Time-optimal time scaling along a path',
      deps: ['robot-7.2', 'robot-6.2', 'robot-5.1'], see: ['robot-7.11', 'robot-7.17', 'robot-6.8', 'robot-4.3'], tags: ['time-optimal', 'phase plane', 'torque limits'], credit: 'Bobrow, Dubowsky & Gibson and, independently, Shin & McKay, 1982–1985',
      refs: ['Lynch–Park §9.4', BOOK('§9.4, pp. 337–345'), 'Shin & McKay 1985, IEEE Trans. Autom. Control 30(6), 531–541 (read in part: pp. 531–532 and the examples on pp. 537–540)', 'Bobrow, Dubowsky & Gibson 1985, Int. J. Robotics Research 4(3), 3–17 (not read; known from Shin & McKay and from Pham)', 'Pfeiffer & Johanni 1987, IEEE J. Robotics Autom. 3(2), 115–123 (not read; known from Pham)', 'Pham 2014, IEEE Trans. Robotics 30(6), 1533–1540 (arXiv version read in part)', 'H. Pham & Q.-C. Pham 2018, IEEE Trans. Robotics 34(3), 645–659 (arXiv version of 2017 read in part)', 'Verscheure et al. 2009, IEEE Trans. Autom. Control 54(10), 2318–2327 (not read; known from Pham)'],
      links: { 'Modern Robotics (free preprint)': MR, 'Shin & McKay': 'https://rtcl.eecs.umich.edu/rtclweb/assets/publications/1985/shin1985minimumtimecontrol.pdf', 'Pham 2014': 'https://arxiv.org/pdf/1312.6533', 'reachability method': 'https://arxiv.org/pdf/1707.07239', 'Bobrow et al. 1985': 'https://doi.org/10.1177/027836498500400301', 'Pfeiffer & Johanni 1987': 'https://doi.org/10.1109/jra.1987.1087090' },
      statement: String.raw`The path $q(s)$, $0\le s\le1$, is fixed; only its timing $s(t)$ is free. Along it the equations of motion without gravity shrink to two numbers per joint,
$$\tau_i=m_i(s)\,\ddot s+c_i(s)\,\dot s^2.$$
Limits $|\tau_i|\le\tau_i^{\max}$ allow at each point $s$ and speed $\dot s$ only
$$L(s,\dot s)\le\ddot s\le U(s,\dot s).$$
The greatest speed that leaves any $\ddot s$ at all is the **velocity limit curve**; above it no timing keeps to the path. The motion lasts $T=\int_0^1ds/\dot s$. If model and path are exact, smooth and free of singular postures, and only torques are limited, then the fastest timing from rest to rest is the **highest permitted curve** in the $(s,\dot s)$ plane. Almost everywhere $\ddot s$ is at $L$ or at $U$.`,
      idea: String.raw`Put $x=\dot s^2$. Then $dx/ds=2\ddot s$, and the limits are linear in $x$ and $dx/ds$. If two curves are permitted, so is the higher of the two at every $s$, because at each $s$ it follows one of them. So one curve is highest, and it makes $\int ds/\sqrt x$ least. Where it lies between $L$ and $U$ with room to spare it could be raised, so it has no such stretch.
**Switches.** From $U$ to $L$ the curve switches below the limit curve. A switch from $L$ to $U$ always lies **on** the limit curve: if there were room above it, the curve could brake a little less before the switch, pass above it and join the old curve later. Many paths have no such touch: up on $U$, down on $L$, one switch.
**L is not “braking”.** In the long example the speed still rises on the first half of the first $L$ arc. On the second $U$ arc it first falls, down to $s\approx0.52$, because there even the greatest permitted $\ddot s$ is negative, and only then rises.
**Computation.** From the end backwards, find at each step the greatest speed from which the end can still be reached. Then go forwards, always with the greatest $\ddot s$ that stays below it.`,
      caption: String.raw`**The fastest timing:** drag the two ends of the path, or change a torque limit. Blue arcs use the greatest $\ddot s$, orange arcs the least. Below, one joint is always at 100% or −100%. Compare the long line with the short one, whose curve never touches the edge. Then change the number of steps and see which digits of the time stay. **One point of the path:** each colour shows which accelerations one joint allows; only the overlap counts. Go back to the long line and slide to about 23.6%: there joint 1 no longer limits the acceleration, only the speed. **Draw your own:** the grey curve is the fastest timing. Try to beat it without overloading a joint. “Slow down just enough” repairs any curve. Then raise single points and see how far your shape gets.`,
      scope: String.raw`**The arm** is the one of lesson 6.2: uniform rods of 2 kg and 1.5 kg, 1 m and 0.8 m long, here in a horizontal plane, without friction. Joint speeds are not limited; with such limits the best curve may also slide along a second edge. Without friction and gravity the permitted speeds at each $s$ form one interval from zero. Shin and McKay show that viscous friction can cut a forbidden island into it.
**All numbers are our own computation.** Torque limits are imposed in the middle of each step. The time of the long example is 1.146 s with 200 steps and 1.148 s with 800 and more. Near the switch on the limit curve the least and greatest $\ddot s$ jump from step to step, which makes the torque of joint 2 twitch there. This is an effect of the grid and narrows with more steps. The switch sits at a **zero-inertia point**, $m_1(s)=0$: there the torque of joint 1 does not depend on $\ddot s$. The arm still has inertia. (At most points of the limit curve $L=U$; at this one an interval is left.) Such points made older integration methods fail; Pham treats them in detail and says that earlier treatments were not fully correct.
Of 267 random lines and torque limits tried with this model, 230 had one switch and 37 had three. That describes our choice of lines, not robots in general.
**The path is given here.** A planner has to find it first (lessons 7.6 to 7.17), and a path with corners must be rounded or the arm must stop at each corner.
**In practice** a joint is at its limit all the time, so no torque is left to correct errors, and the acceleration jumps at every switch. Planners therefore keep a reserve.
**Credit.** Shin and McKay write that Bobrow and colleagues reached similar results independently, and cite a thesis of 1982 and a talk of 1983. Verscheure and colleagues later turned the problem into convex optimisation. The method used here follows H. Pham and Q.-C. Pham.`,
      viz: phaseViz,
    },
  ],
};
