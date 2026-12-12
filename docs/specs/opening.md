# GetMath — Chapter 1 Specification

## Algebra, graphs, notation and Python

| Property | Specification |
|---|---|
| Chapter ID | `opening` |
| Position | Part 0 — Opening |
| Hook | What can a formula tell you about a penguin? |
| Entry requirement | Secondary-school algebra |
| Target competence | Level 2 — Working understanding |
| Returning dataset | Palmer Penguins |
| Status | Approved by Ammar on 2026-12-12 (issue #33) |

---

## 1. Goals

### 1.1 Purpose

Establish the mathematical and computational language used throughout GetMath: formulas describe relationships, graphs make them visible, tables record observations, and programs apply rules repeatedly.

The recurring question is:

> Can we use the length of a penguin's flipper to estimate its body mass?

The learner acquires the tools needed to understand a statistical model later, without learning how to fit one yet.

### 1.2 Learning outcomes

| ID | Outcome | Level |
|---|---|---:|
| O1 | Classify natural numbers, integers, rational numbers and real numbers, recognising overlapping membership. | 2 |
| O2 | Evaluate expressions involving fractions, negatives, parentheses, powers and roots. | 2 |
| O3 | Distinguish values, variables, constants, expressions, equations and definitions. | 2 |
| O4 | Rearrange formulas and solve simple equations using reversible operations. | 2 |
| O5 | Interpret a function as a rule assigning exactly one output to each allowed input. | 2 |
| O6 | Move between a function's formula, table and graph. | 2 |
| O7 | Calculate and interpret slope and intercept, including units. | 2 |
| O8 | Distinguish observed measurements from model estimates. | 2 |
| O9 | Read indexed observations and retrieve corresponding data-table values. | 2 |
| O10 | Distinguish mathematical equality, mathematical definition and Python assignment. | 2 |
| O11 | Read Python values, arithmetic, assignments, lists, indexing, function calls and simple loops. | 2 |
| O12 | Predict the printed output of a short program applying a mathematical rule to observations. | 2 |
| O13 | Recognise how these representations contribute to machine learning. | 1 |

Elementary derivations support working understanding. Independent derivation of unfamiliar results is not required at Level 2.

### 1.3 Scope boundaries

Defer to later chapters:

- Summation notation and the summation operator.
- Formal sets, proof techniques, inequalities and induction.
- Completing the square.
- Formal function theory, composition and inverse functions.
- Exponentials and logarithms.
- Linear algebra, calculus and probability.
- Regression, correlation and optimisation.
- Python function definitions, libraries, comprehensions and data frames.

None may be required to complete Chapter 1.

---

## 2. Prerequisites and readiness

### 2.1 Assumed knowledge

Previous school exposure to arithmetic, fractions, negative numbers, elementary powers and square roots, simple algebra and measurement units.

Reliable recall is not assumed. No programming, statistics or specialised software is required.

### 2.2 Readiness check

Present before Lesson 1. Supply brief notation reminders where necessary.

| ID | Sample item | Answer | Diagnostic purpose |
|---|---|---|---|
| R1 | 1/2 + 1/4 | 3/4 | Fraction addition |
| R2 | (3/4) ÷ (1/2) | 3/2 | Fraction division |
| R3 | −4 + 7 | 3 | Signed arithmetic |
| R4 | 6 − (−2) | 8 | Subtracting negatives |
| R5 | (−3)² | 9 | Powers of negative numbers |
| R6 | √49 | 7 | Square roots |
| R7 | Compare −3² and (−3)². | −9 and 9 | Preview: unary minus and precedence |
| R8 | 12 ÷ 3 × 2 | 8 | Preview: equal-precedence operations |
| R9 | Find the missing number in 3 × □ + 2 = 14. | 4 | Elementary algebra |

### 2.3 Remediation

- R1–R6 and R9: incorrect answers lead to targeted refreshers, explanations and parallel questions; demonstrated skills permit skipping repetitive practice.
- R7 and R8: preview items only; incorrect answers direct learners to L1.2 and do not indicate missing prerequisites.
- Readiness results do not establish chapter mastery, block access or excuse learners from newly introduced concepts.

---

## 3. Chapter architecture

### 3.1 Returning dataset and model

Use `data/penguins.csv`, with source and licence documented in `THIRD_PARTY_NOTICES.md`.

The Palmer Penguins dataset contains 344 observations, of which 342 have all four required measurements:

- Bill length: mm.
- Bill depth: mm.
- Flipper length: mm.
- Body mass: g.

Distinguish throughout:

1. Observed measurements from the dataset.
2. Constructed examples chosen for teaching.
3. Model estimates calculated using a rule.

The recurring teaching model is:

    f(x) = 4200 + 50(x − 200)

Equivalently:

    f(x) = 50x − 5800

Here, x is flipper length in mm and f(x) is estimated body mass in g.

The least-squares line calculated from the 342 complete observations is approximately:

    f(x) = 49.69x − 5780.8

The teaching model uses rounded coefficients close to those of the fitted line. Its simpler arithmetic supports the introductory learning objectives.

Explain that a later chapter will establish how a line can be fitted to observations. Chapter 1 supplies the rule without teaching the fitting process.

Neither rule guarantees an accurate estimate for an individual penguin.

### 3.2 Lesson sequence

| Lesson | Subject | Dependencies |
|---|---|---|
| L1 | Formulas and equations | Readiness skills |
| L2 | Functions and graphs | Expressions and substitution |
| L3 | Straight lines | Functions, coordinates and rearrangement |
| L4 | Indexed observations and data tables | Coordinates, functions and model estimates |
| L5 | Reading Python | Arithmetic, rules and indexed observations |

Retain the approved order.

### 3.3 Common conventions

Follow the teaching sequence, practice and assessment rules in CHARTER.md §§4 and 6.

Each lesson begins with an animated problem story; prerequisite retrieval follows its first problem frame, before any dependent calculation. The final story frame introduces the formula or formal representation.

Animation accessibility, assessment methods, hint progression and progress states follow CHARTER.md §§4 and 6 and the design specification.

---

## Lesson 1 — Formulas and equations: rearranging and solving

**ID:** `opening-01`  
**Outcomes:** O1–O4, mathematical portion of O10.

### Opening story

1. A researcher records a penguin's mass in grams.
2. A colleague needs the same measurement in kilograms.
3. Each kilogram contains 1000 grams.
4. Multiplying the mass in kilograms by 1000 gives the mass in grams.
5. We need to reverse that operation when starting with grams.
6. Calling the mass in grams M and the mass in kilograms k, we write M = 1000k.

### Retrieval opener

Recall multiplication and division as inverse operations, multiply a decimal by 1000 and identify the first operation in a grouped expression.

### Sections in teaching order

#### 1.1 Numbers describe different quantities

- Counting, measurements and signed changes.
- Natural numbers, including zero by GetMath's convention; explicitly acknowledge that many books begin at one.
- Integers, including negatives.
- Rational numbers as fractions of integers with non-zero denominators.
- Real numbers as numbers represented on the number line, including irrational numbers.
- Overlapping membership rather than mutually exclusive categories.
- Recorded numerical measurements versus real-valued physical quantities.

Use number-set names; defer formal set notation.

#### 1.2 Reading arithmetic expressions

- Arithmetic symbols, parentheses and grouping.
- Positive integer powers as repeated multiplication.
- Square roots as non-negative square roots.
- Unary minus versus subtraction.
- Precedence: grouping, powers, unary minus, multiplication/division, addition/subtraction.
- Operations of equal precedence proceed left to right for multiplication/division and addition/subtraction.
- Contrast −3² with (−3)² and encourage explicit grouping.

A root symbol groups everything under it, so evaluate the expression under the root first, as with parentheses.

#### 1.3 From numbers to symbols

- Values, variables, constants and coefficients.
- Expressions as calculations.
- Equations as assertions of equality.
- Formulas as symbolically expressed relationships or rules.
- Substitution and implicit multiplication.
- Equality as a relationship, not a left-to-right calculation instruction.

These categories can overlap: a formula may also be an equation.

#### 1.4 Equality and reversible operations

- A solution is a value satisfying an equation.
- Adding or subtracting the same quantity on both sides.
- Multiplying or dividing both sides by a known non-zero number.
- Reversibility as the reason solutions are preserved.
- Multiplication by zero loses information; division by zero is undefined.

Avoid unexplained instructions to move terms across an equals sign.

#### 1.5 Combining equal quantities and distributing

- Represent 3x visually as three equal quantities, each of unknown size x.
- Remove one quantity x, leaving two equal quantities.
- Connect the picture to repeated addition and subtraction.
- Establish:

      3x − x = (3 − 1)x = 2x

- Extend the reasoning to simple combinations such as 4x + 2x.
- Introduce the general distributive law in both directions:

      a(b + c) = ab + ac
      a(b − c) = ab − ac

- Connect collecting like terms to this law.
- Explain why quantities with different symbolic factors cannot generally be combined in the same way.

The repeated-quantity picture motivates the law; the general real-number law is stated, not formally proved.

#### 1.6 Solving equations

- Reverse operations in a justified order.
- Progress from one-operation equations to multiple operations.
- Solve equations containing the variable on both sides only after L1.5.
- Check solutions by substitution into the original equation.

#### 1.7 Rearranging formulas

- Distinguish finding a numerical solution from expressing one variable in terms of another.
- Identify the variable to isolate.
- Rearrange conversion and simple affine formulas.
- State non-zero denominator conditions.

#### 1.8 Equality, definition and assignment

Distinguish an equation asserting equality from a definition introducing a name or rule. Both mathematical uses retain the meaning of equality.

Preview verbally that Python uses the same symbol for assignment; defer its syntax and execution semantics to L5.

### Interactions

| ID | Objective and interaction | Accessible alternative |
|---|---|---|
| I1.1 | Classify numbers into every applicable category; reveal overlapping membership. | Labelled checkboxes and explanations. |
| I1.2 | Select the next operation; compare differently grouped expressions. | Ordered choices and intermediate calculations. |
| I1.3 | Predict a substitution result before revealing its calculation. | Number field and textual steps. |
| I1.4 | Apply operations to equation sides and discover which preserve solutions. | Operation selectors, operands and transformation history. |
| I1.5 | Choose a variable to isolate and order reversible operations. | Keyboard-operable step ordering. |
| I1.6 | Remove or combine equal symbolic quantities and connect the result to coefficients. | Quantity-count fields and equivalent expressions. |

A balance visual may motivate equality, but must not represent negative quantities as literal negative physical weights.

### Worked examples

- Classify zero, a negative integer, a fraction, a terminating decimal and an irrational number.
- Compare −3² with (−3)² and evaluate a grouped expression.
- Convert a penguin's mass between grams and kilograms.
- Solve `3x + 2 = 14`.
- Derive `3x − x = 2x` and collect simple like terms.
- Solve `3x + 2 = x + 10`.
- Rearrange `M = 1000k` for k.
- Rearrange `y = 4x + 7` for x.

### Practice

Number classification, precedence, substitution, valid equation transformations, collecting like terms, equation solving, rearrangement and checking solutions.

Fade support from supplied steps to independent work.

### Transfer

A digital scale includes the mass of an empty container. Construct or select an equation, isolate the contents' mass and interpret the result with units.

The learner must translate a situation into mathematics.

### Exit retrieval

Classify a decimal, evaluate unary minus with grouping, justify an equation transformation, combine like terms and identify variables and constants.

---

## Lesson 2 — Functions as rules, and their graphs

**ID:** `opening-02`  
**Outcomes:** O5, O6, O13.

### Opening story

1. A researcher wants to convert several penguins' masses from kilograms to grams.
2. Each conversion uses the same calculation.
3. We multiply the input mass by 1000 to obtain the output mass.
4. We can organise the inputs and outputs in a table.
5. Plotting those pairs makes the conversion relationship visible.
6. Calling the input x and the conversion rule f, we write f(x) = 1000x.

Here x is the mass value in kg and f(x) is the corresponding mass value in g.

### Retrieval opener

Substitute into an expression, identify a variable and constant, and evaluate multiplication followed by addition.

### Sections in teaching order

#### 2.1 Why a rule is useful

Reusable calculations, inputs and outputs; distinguish measured inputs from calculated outputs.

#### 2.2 What makes a rule a function?

Exactly one output for each allowed input; different inputs may share an output. Allowed inputs depend on the rule and context.

Defer formal domain and codomain notation.

#### 2.3 Naming a function

Introduce f, x, f(x), evaluation at a numerical input and y = f(x). Contrast function notation with multiplication.

#### 2.4 Representing a function as a table

Choose inputs, calculate outputs and preserve their pairings. Distinguish tables of calculated values from tables of measurements.

#### 2.5 Coordinates and axes

Horizontal and vertical axes, origin, signed coordinates, scales, labels, units and ordered coordinate pairs.

#### 2.6 From table to graph

Plot calculated pairs; explain that sampled points do not exhaust a rule. Connect points only when intermediate inputs and outputs are justified.

Contrast continuous conversion rules, discrete counting rules and observed data.

#### 2.7 From graph back to numbers

Read outputs and suitable corresponding inputs. Distinguish exact grid readings from approximate readings using approximately-equal notation.

Compare two rules where their outputs match; defer formal inverse functions.

### Interactions

| ID | Objective and interaction | Accessible alternative |
|---|---|---|
| I2.1 | Predict a rule's output before revealing its calculation. | Input field and calculation steps. |
| I2.2 | Construct mappings and identify those satisfying the function definition. | Editable pair table and choices. |
| I2.3 | Link substitution, table entries and plotted points as an input changes. | Number field, table highlight and coordinate text. |
| I2.4 | Read a graph point and match it to its table entry. | Selectable points or coordinate choices. |
| I2.5 | Decide whether intermediate points are meaningful in continuous and discrete contexts. | Scenario choices and explanations. |

### Worked examples

- Evaluate `f(x) = 2x + 3`.
- Construct and plot negative, zero and positive input values.
- Identify a relationship that fails the function definition.
- Read an approximate graphical output.
- Compare continuous unit conversion with purchasing whole items.

### Practice

Function evaluation, valid mappings, missing table entries, matching formulas/tables/graphs, plotting coordinates and interpreting scales and units.

### Transfer

Compare fixed-charge and distance-based delivery rules. Match graphs, calculate charges, explain the horizontal graph and identify a supplied distance where the charges agree.

### Exit retrieval

Interpret f(4), assess repeated outputs, read an ordered pair and explain why observed points are not automatically connected.

---

## Lesson 3 — Straight lines, slope and intercept

**ID:** `opening-03`  
**Outcomes:** O6–O8, O13.

### Opening story

1. Penguins can have different flipper lengths.
2. We want a simple rule whose estimated mass changes with flipper length.
3. We use a reference length of 200 millimetres and a reference estimate of 4200 grams.
4. Our rounded model increases the estimate by 50 grams for every additional millimetre.
5. The estimated change in mass is 50 times the change in length from the reference.
6. For flipper length x in millimetres, our estimate in grams is f(x) = 4200 + 50(x − 200).

### Retrieval opener

Calculate differences, read two graph points, evaluate a function and identify constants and coefficients.

### Sections in teaching order

#### 3.1 Change in one quantity

Initial and final values, signed changes and consistent subtraction order.

#### 3.2 Comparing two changes

Draw a change triangle between two points. Divide vertical change by horizontal change and interpret the quotient in output units per input unit.

Require non-zero horizontal change.

#### 3.3 Slope

Introduce m as slope. Calculate it from two points and interpret positive, negative and zero values.

- Reverse both subtraction orders and show the quotient is unchanged.
- Explain why horizontal lines have zero slope and vertical lines have undefined slope.
- Show that axis scaling can change apparent steepness without changing slope.

State the geometric fact that a non-vertical straight line has the same slope between every pair of distinct points. Motivate it with similar-looking change triangles.

The formal justification uses similar triangles and is not proved here.

#### 3.4 Intercept

Introduce b as the output at zero and distinguish the intercept value from the point (0, b).

A mathematical intercept need not have a physically meaningful interpretation.

#### 3.5 Constant-rate rules and their straight-line form

Define a constant-rate rule independently of its geometric appearance:

For any non-zero change in input within the rule's domain, the output change equals m times that input change.

This applies to fractional and negative changes as well as whole units.

For a rule defined at zero, let its output there be b.

Derive:

    y − b = m(x − 0)
    y = mx + b

Then independently establish that any rule of this algebraic form has slope m between any two different inputs by subtracting its outputs and dividing by the input difference.

Introduce a change calculation using named first and second coordinates, without subscripts.

State the geometric correspondence:

- The graph of an affine rule over the real numbers is a non-vertical straight line.
- Every non-vertical straight line is represented by such a rule.

This correspondence rests on elementary coordinate geometry and similar triangles; it is not proved here.

A restricted input interval produces only the corresponding portion of the line.

L3.2–L3.4 use the geometric fact to interpret slope and intercept. L3.5 proceeds from a constant-rate assumption to an algebraic rule, then derives its constant slope. It does not use that derivation as proof of the geometric fact.

#### 3.6 Finding a straight-line rule from two points

Calculate slope, substitute one point, isolate the intercept and check both points.

Explain existence and uniqueness within the family y = mx + b when the input coordinates differ.

Do not equate this construction with fitting a regression model.

#### 3.7 The rounded penguin model

Return to:

    f(x) = 4200 + 50(x − 200)

Interpret 4200 as the estimate at 200 mm and 50 as the slope in g/mm.

Use L1.5 to expand and simplify:

    f(x) = 50x − 5800

Explain why the mathematical intercept of −5800 g is not a plausible penguin mass.

Identify the rule as a rounded approximation to the least-squares line encountered later. Its derivation from data is deferred.

Compare calculated estimates with actual observations and explain the limits of extrapolation.

### Interactions

| ID | Objective and interaction | Accessible alternative |
|---|---|---|
| I3.1 | Select two points, predict slope and reveal the change triangle. | Coordinate fields and calculation. |
| I3.2 | Change slope while holding intercept fixed; predict effects. | Slope field and comparison table. |
| I3.3 | Change intercept while holding slope fixed; distinguish translation from rate change. | Intercept field and comparison table. |
| I3.4 | Change axis scaling without changing slope. | Scale selectors and numerical comparison. |
| I3.5 | Construct a line through two points and verify both. | Slope/intercept fields and substitution feedback. |
| I3.6 | Compare the rounded penguin rule with observed measurements. | Observation selector and numerical comparison. |

### Worked examples

- Calculate slope between (1, 3) and (4, 9).
- Reverse point order and repeat.
- Interpret positive, negative and zero slopes.
- Explain undefined slope for a vertical line.
- Determine a line from two points.
- Interpret the intercept of a scale reading including an empty container.
- Convert the reference-based penguin formula to slope-intercept form.
- Compare a model estimate with an observed mass.

### Practice

Calculate changes and slopes, interpret units, identify coefficients, construct straight-line rules, predict coefficient changes and distinguish exact calculations from uncertain physical estimates.

### Transfer

A water tank drains at a constant rate. Use two recorded values to construct a rule, interpret its negative slope and intercept, and explain why indefinite extrapolation is physically impossible.

### Exit retrieval

Explain slope without relying on visual steepness, calculate a slope, interpret an intercept and distinguish an exact calculation from an accurate physical prediction.

---

## Lesson 4 — Subscripts, indexed observations and tables of data

**ID:** `opening-04`  
**Outcomes:** O8, O9, O13.

### Opening story

1. A penguin can be described by several measurements.
2. We have measurements for hundreds of penguins.
3. Reusing one variable name for every observation would make its value ambiguous.
4. A table keeps measurements belonging to each observation together.
5. We attach an observation number to distinguish the entries.
6. Writing flipper length as x and observed mass as y, the first observation is (x₁, y₁) = (181, 3750).

Flipper length is measured in mm and mass in g.

### Retrieval opener

Interpret a coordinate pair, distinguish an observation from an estimate and evaluate the rounded penguin model.

### Sections in teaching order

#### 4.1 Anatomy of a data table

Observations, rows, columns, variables, measurements, labels and units; introductory distinction between numerical and categorical entries.

#### 4.2 Introducing subscripts

Use x₁, x₂, x₃ and corresponding y values. Explain that subscripts identify entries rather than specify arithmetic operations.

Contrast subscripts with powers.

#### 4.3 General indexing

Introduce i as an observation index and n as the number of observations in a specified collection.

Use xᵢ, yᵢ and (xᵢ, yᵢ) for aligned measurements. Mathematical observation indexing starts at one.

Distinguish collection position from a persistent source identifier.

Defer summation and double-indexed arrays.

#### 4.4 Reading actual penguin observations

| Original observation | Bill length (mm) | Bill depth (mm) | Flipper length (mm) | Body mass (g) |
|---|---:|---:|---:|---:|
| 1 | 39.1 | 18.7 | 181 | 3750 |
| 2 | 39.5 | 17.4 | 186 | 3800 |
| 3 | 40.3 | 18.0 | 195 | 3250 |
| 4 | Missing | Missing | Missing | Missing |
| 5 | 36.7 | 19.3 | 193 | 3450 |

These identifiers represent positions in the original curated dataset, not permanent biological identifiers.

#### 4.5 Missing measurements

Missing means unavailable, not zero. Missing values cannot supply ordinary numerical coordinates.

Distinguish 344 original observations from 342 complete four-measurement observations.

Preserve original identifiers during filtering and sorting. If a filtered collection receives new positional indices, label these separately.

Defer imputation and general missing-data strategies.

#### 4.6 Tables and scatter plots

Plot valid paired observations, link rows to points and examine repeated flipper lengths with different masses.

Distinguish scatter plots from graphs of functions. Do not connect observations in arbitrary row order.

#### 4.7 Observations and model outputs

Use yᵢ for observed mass and f(xᵢ) for its model estimate.

Compare the values numerically. Explain why one input can have a single model estimate but multiple observed masses.

Defer residual notation and formal error measures.

### Interactions

| ID | Objective and interaction | Accessible alternative |
|---|---|---|
| I4.1 | Select an indexed symbol and locate its table cell. | Row/variable selectors and cell description. |
| I4.2 | Construct valid pairs and detect mismatched rows. | Coordinate choices or numeric fields. |
| I4.3 | Link table rows to scatter-plot points and vice versa. | Observation list and coordinate readout. |
| I4.4 | Identify complete rows and observe the distortion caused by replacing missing values with zero. | Before-and-after tables and choices. |
| I4.5 | Compare an observed mass with the model estimate for that observation. | Selector and comparison table. |
| I4.6 | Sort observations while preserving original identifiers. | Sort controls and labelled IDs/positions. |

### Worked examples

- Read x₂ and y₂.
- Distinguish x₃ from x².
- Identify an incorrectly paired flipper length and mass.
- Explain why observation 4 cannot supply a numerical point.
- Locate an observation in a table and scatter plot.
- Evaluate f(x₂) and compare it with y₂.

### Practice

Retrieve indexed values, interpret symbols, identify valid pairs, recognise missing values, preserve identifiers after sorting, compare estimates with observations and distinguish scatter plots from function graphs.

### Transfer

Use equipment-monitoring data containing temperatures, energy consumption, a missing reading and reordered records.

Retrieve indexed measurements, preserve pairings, identify plottable observations and distinguish measured from calculated values.

### Exit retrieval

Explain i in xᵢ, distinguish subscripts from powers, identify valid pairs, explain missing versus zero and distinguish yᵢ from f(xᵢ).

---

## Lesson 5 — Reading simple Python

**ID:** `opening-05`  
**Outcomes:** O10–O12.

### Opening story

1. We have a mathematical rule for estimating penguin mass.
2. We can calculate an estimate manually for one flipper length.
3. Repeating the calculation hundreds of times would be tedious.
4. A computer can store inputs and repeat the calculation.
5. Python writes multiplication using an asterisk and keeps our parentheses.
6. Calling the input length, the rule becomes 4200 + 50 * (length - 200).

### Retrieval opener

Evaluate the penguin rule, locate a table observation, explain parentheses and distinguish a variable from its current value.

### Sections in teaching order

#### 5.1 Values and expressions

Integer values, floating-point values and strings.

Translate mathematical arithmetic into Python: explicit multiplication, division, exponentiation, parentheses and precedence.

Briefly acknowledge that floating-point arithmetic is not generally exact; defer representation details.

#### 5.2 Function calls and printed output

Introduce print(...) as a function call displaying supplied values. Explain arguments, parentheses and consecutive output lines.

Distinguish calculating a value from displaying it. Use ordinary Python script semantics, not automatic interactive-environment display.

Defer function definitions and return-value mechanics.

#### 5.3 Assignment

A variable name refers to a value. Evaluate the right-hand expression before assigning its result to the left-hand name.

Trace reassignment and contrast mass = mass + 250 with a mathematical equation.

#### 5.4 Lists

Ordered collections, square brackets and commas. Distinguish an individual value from a list.

Introduce len(...) and explain its result before using that result as an argument to print(...).

#### 5.5 Python indexing

Zero-based indexing and retrieval of the first, second and third entries.

Mathematical observation 1 corresponds to Python index 0 only when the list starts at that observation and preserves its position.

Original identifiers are not necessarily current list positions.

Defer negative indexing, slicing and detailed exception handling.

#### 5.6 Translating a formula

Readable variable names, explicit multiplication, preserved grouping and tracing calculations against their mathematical equivalents.

#### 5.7 Repeating a calculation

Introduce for, a loop variable, in, the colon and indentation.

Trace each iteration, showing its input, calculation and output. Defer accumulators, counters and nested loops.

#### 5.8 Reading a complete miniature program

Combine a list of flipper lengths, iteration, the rounded mass rule and printed estimates.

Every line must use previously introduced concepts.

The learner reads and traces programs; independent program authoring is not required.

### Interactions

| ID | Objective and interaction | Accessible alternative |
|---|---|---|
| I5.1 | Predict an arithmetic result or printed output. | Numeric or choice input and feedback. |
| I5.2 | Trace assignments and identify the current value after each line. | Step buttons and variable-state table. |
| I5.3 | Match Python indices to list entries. | Index fields and labelled list table. |
| I5.4 | Match mathematical expressions to Python syntax. | Keyboard-operable choices. |
| I5.5 | Predict each loop iteration before advancing. | Step buttons and iteration table. |
| I5.6 | Predict a program's complete output before revealing it. | Prediction fields and plain-text expected output. |

All Python interactions are display-only, following CHARTER.md §§4 and 6 and the design specification.

### Worked examples

- Read integer, floating-point and string values.
- Translate grouped arithmetic into Python.
- Trace assignment and reassignment.
- Retrieve list entries using zero-based indexing.
- Read a len(...) call.
- Translate and evaluate the penguin rule.
- Trace three loop iterations producing estimates.

### Practice

Predict arithmetic output, trace stored values, retrieve indexed entries, distinguish uses of equality/assignment, complete execution traces, order loop outputs and independently predict a complete program's output.

### Transfer

Read a program converting recorded quantities into different units. Identify its rule, trace its list-processing loop, predict output and explain which instruction repeats.

Use a different transformation and context from the penguin model.

### Exit retrieval

Identify multiplication and exponentiation syntax, explain assignment order, retrieve a list entry, explain zero-based indexing and predict a two-iteration loop's output.

---

## 4. Chapter-end mixed practice

A cumulative challenge, not a sixth lesson.

| Component | Skills assessed |
|---|---|
| A — Foundations | Number classification, precedence, equation solving, formula rearrangement. |
| B — Relationships | Function evaluation, tables, graphs, slope, intercept and extrapolation. |
| C — Observations | Indexed measurements, correct pairings, missing values, observed versus estimated outputs. |
| D — Computation | Python translation, assignment, list indexing and loop output. |

### Integrated transfer

Use an equipment-calibration scenario:

1. Supply observed input-output measurements.
2. Provide two reference points defining a calibration line.
3. Require calculation and interpretation of slope and intercept.
4. Calculate an estimate for a selected observation.
5. Compare estimated and observed outputs.
6. Present a short Python program applying the rule to several inputs.
7. Require prediction and interpretation of its output.

Do not imply that the calibration line is a statistical fit to all observations.

Assessment methods, progressive hints, paper-based self-marking and full solutions follow CHARTER.md §§4 and 6.

---

## 5. Notation register

Opening-story notation is introduced with immediate plain-language definitions. Formal treatment follows in the indicated section.

| Order | Notation | Meaning | First appearance / formal treatment |
|---:|---|---|---|
| 1 | +, −, ×, ÷ | Arithmetic operations | Readiness / L1.2 |
| 2 | a/b | Fraction or quotient; non-zero denominator | Readiness / L1.1 |
| 3 | (...) | Grouping | Readiness / L1.2 |
| 4 | x², x³ | Second and third powers | Readiness / L1.2 |
| 5 | √x | Non-negative square root | Readiness / L1.2 |
| 6 | −x | Unary negation | Readiness / L1.2 |
| 7 | = | Equality; also used in definitions | Readiness / L1.3, L1.8 |
| 8 | M, k, x, y | Symbols representing quantities | L1 opening / L1.3, as needed |
| 9 | 3x | Implicit multiplication | L1 opening / L1.3 |
| 10 | f | Function name | L2 opening / L2.3 |
| 11 | f(x) | Output for input x | L2 opening / L2.3 |
| 12 | f(3) | Function evaluated at 3 | L2.3 |
| 13 | y = f(x) | Output named y | L2.3 |
| 14 | (x, y) | Ordered coordinate pair | L2.5 |
| 15 | ≈ | Approximately equal | L2.7 |
| 16 | m | Slope | L3.3 |
| 17 | b | Vertical intercept value | L3.4 |
| 18 | y = mx + b | Constant-rate rule in slope-intercept form | L3.5 |
| 19 | x₁, x₂, y₁, y₂ | Indexed measurements | L4 opening / L4.2 |
| 20 | i | General observation index | L4.3 |
| 21 | xᵢ, yᵢ | Aligned indexed measurements | L4.3 |
| 22 | n | Number of observations in a collection | L4.3 |
| 23 | (xᵢ, yᵢ) | Paired observations | L4.3 |
| 24 | f(xᵢ) | Model estimate for an indexed input | L4.7 |
| 25 | *, /, ** | Python arithmetic operators | L5 opening / L5.1 |
| 26 | "text" | Python string literal | L5.1 |
| 27 | print(...) | Output function call | L5.2 |
| 28 | = | Python assignment | L5.3 |
| 29 | [a, b, c] | Python list | L5.4 |
| 30 | len(...) | Function obtaining list length | L5.4 |
| 31 | lengths[0] | List-entry access | L5.5 |
| 32 | for ... in ...: | Iteration statement | L5.7 |
| 33 | Indentation | Membership of instructions in the loop body | L5.7 |

### Conventions

- Use number-set names, not formal set symbols.
- Use plain-language changes, not Greek delta notation.
- Introduce a, b and c as placeholder quantities before stating the distributive law; they are local to that example.
- Explain reused letters when their roles change.
- Use m and b consistently for slope and intercept.
- Avoid subscripts in L3 derivations.
- Use f(xᵢ) for model estimates; defer hat notation.
- Distinguish one-based mathematical positions, zero-based Python positions and persistent observation IDs.
- Give physical variables appropriate units.
- Distinguish mathematical typography from Python syntax.

---

## 6. Misconception register

Each misconception must be exposed through an activity rather than addressed solely through a warning.

### Lesson 1

| ID | Misconception | Revealing activity |
|---|---|---|
| M1.1 | Number categories are mutually exclusive. | Classify an integer into every applicable category. |
| M1.2 | Zero is neither natural nor an integer. | Classify zero under GetMath's stated convention. |
| M1.3 | All decimals are irrational. | Express a terminating decimal as a fraction. |
| M1.4 | Unary minus always belongs to a power's base. | Compare −3² with (−3)². |
| M1.5 | Multiplication always precedes division. | Evaluate 12 ÷ 3 × 2 step by step. |
| M1.6 | Every variable is an unknown to solve. | Compare solving with evaluating a supplied input. |
| M1.7 | Equality means calculate the answer next. | Assess expressions on both sides of an equality. |
| M1.8 | Moving a term automatically changes its sign. | Identify the actual operation on both sides. |
| M1.9 | Every identical operation preserves solutions. | Multiply both sides by zero and test previously invalid values. |
| M1.10 | Rearrangement changes a formula's relationship. | Compare equivalent forms using matching values. |
| M1.11 | √49 denotes both 7 and −7. | Contrast evaluating a square root with finding numbers whose square is 49. |
| M1.12 | 3x − x = 3, or the variable disappears. | Remove one of three equal symbolic quantities; test the result using multiple values of x. |

### Lesson 2

| ID | Misconception | Revealing activity |
|---|---|---|
| M2.1 | f(x) means multiplication. | Match notation to input-output meaning. |
| M2.2 | Different inputs must have different outputs. | Classify a constant rule. |
| M2.3 | A function can assign several outputs to one input. | Identify an invalid mapping. |
| M2.4 | Coordinates can be reversed freely. | Compare points with reversed coordinates. |
| M2.5 | Every table or graph represents a function. | Compare a function with repeated observed inputs and different outputs. |
| M2.6 | All plotted points should be connected. | Compare discrete counts, observations and a continuous rule. |
| M2.7 | Graph readings are always exact. | Compare a coarse visual reading with a calculation. |

### Lesson 3

| ID | Misconception | Revealing activity |
|---|---|---|
| M3.1 | Slope is vertical change alone. | Compare equal rises across different horizontal changes. |
| M3.2 | Slope is horizontal change divided by vertical change. | Compare calculations and their units. |
| M3.3 | Reversing point order reverses slope. | Calculate slope in both directions. |
| M3.4 | Horizontal slope is undefined. | Calculate zero vertical change over non-zero horizontal change. |
| M3.5 | Vertical slope is zero. | Identify the zero denominator. |
| M3.6 | Apparent steepness determines numerical slope. | Change axis scaling while preserving the rule. |
| M3.7 | The intercept is where observations begin. | Compare the first observation with the output at zero. |
| M3.8 | The intercept must be physically meaningful. | Interpret the negative penguin-model intercept. |
| M3.9 | Exact calculations guarantee accurate physical predictions. | Compare an estimate with its observed mass. |
| M3.10 | A line valid over one range is valid everywhere. | Extrapolate the draining-tank model beyond its meaningful range. |

### Lesson 4

| ID | Misconception | Revealing activity |
|---|---|---|
| M4.1 | Subscripts are powers. | Contrast x₂ with x². |
| M4.2 | Values from different rows form one observation. | Detect deliberately mismatched pairs. |
| M4.3 | An index is the measured value. | Identify index and measurement separately. |
| M4.4 | Missing means zero. | Compare data before and after incorrect zero substitution. |
| M4.5 | The original dataset has only 342 observations. | Compare original and complete-case counts. |
| M4.6 | Sorting changes observation identities. | Reorder records while preserving original IDs. |
| M4.7 | Every observed relationship is a function. | Examine equal flipper lengths with different masses. |
| M4.8 | A model estimate is the recorded measurement. | Compare yᵢ and f(xᵢ). |

### Lesson 5

| ID | Misconception | Revealing activity |
|---|---|---|
| M5.1 | Python accepts implicit multiplication. | Choose between 2x and 2 * x. |
| M5.2 | Python uses ^ for powers. | Select the correct exponentiation syntax. |
| M5.3 | Assignment is a mathematical equation. | Trace mass = mass + 250. |
| M5.4 | A variable's value cannot change. | Trace reassignment. |
| M5.5 | Every calculated expression is printed automatically. | Compare printed and unprinted expressions in a script. |
| M5.6 | The first list index is one. | Retrieve the first two entries. |
| M5.7 | Original observation IDs equal current Python indices. | Compare IDs with positions in a filtered list. |
| M5.8 | A loop executes its body only once. | Trace three iterations and count output lines. |
| M5.9 | Indentation is decorative. | Identify which instruction belongs to the loop body. |
| M5.10 | The site's Run button executes Python. | Check understanding of the expected-output disclosure. |
| M5.11 | Every decimal calculation is exact in Python. | Compare verified floating-point output with exact arithmetic. |

---

## 7. Proof and justification register

Definitions, conventions, empirical facts and mathematical results must be distinguished.

Elementary justification is required where indicated. Formal proofs outside the chapter's prerequisites are deferred explicitly.

| ID | Result or assertion | Assumptions | Dependencies | Treatment |
|---|---|---|---|---|
| P01 | Number categories have overlapping membership. | Natural numbers include zero by convention; ordinary real arithmetic. | Number definitions. | Explain inclusions using definitions and examples, L1.1. |
| P02 | Every integer is rational. | An integer a equals a/1. | Fraction definition. | Derive, L1.1. |
| P03 | Irrational real numbers exist, including √2. | Ordinary real-number system. | Number categories. | State; not proved here. |
| P04 | A terminating decimal is rational. | Finite decimal places. | Place value and fractions. | Express over a suitable power of ten, L1.1. |
| P05 | Precedence determines expression interpretation. | Standard notation conventions. | Arithmetic notation. | Explain convention, L1.2. |
| P06 | The square-root symbol gives the non-negative square root. | Non-negative real input. | Powers. | Definition, L1.2. |
| P07 | Adding/subtracting the same quantity preserves solutions. | Operations defined on both sides. | Equality and inverses. | Justify by applying the inverse, L1.4. |
| P08 | Multiplying/dividing by the same known non-zero number preserves solutions. | Non-zero multiplier or divisor. | Equality and inverses. | Justify by applying the inverse, L1.4. |
| P09 | Multiplication by zero cannot generally be reversed. | Ordinary real arithmetic. | Multiplication and solutions. | Counterexample, L1.4. |
| P10 | Division by zero is undefined. | Division interpreted through inverse multiplication. | Inverse operations. | Explain absence of a unique quotient, L1.4. |
| P11 | Multiplication distributes over addition and subtraction. | Real-valued expressions. | Elementary arithmetic. | Motivate using concrete representations; general law not proved here, L1.5. |
| P11a | 3x − x = (3 − 1)x = 2x. | Equal symbolic quantities; ordinary real arithmetic. | Repeated addition, P11. | Build from three equal quantities; connect to the distributive law, L1.5. |
| P12 | ax + b = c has a unique real solution when a is non-zero. | Real coefficients; a non-zero. | P07, P08. | Derive by isolating x, L1.6. |
| P13 | Reversible rearrangement preserves a formula's relationship. | Transformations defined and reversible. | P07, P08, P11. | Justify through selected rearrangements, L1.7. |
| P14 | A function assigns exactly one output to each allowed input. | Specified rule and allowed inputs. | Expressions and substitution. | Definition, L2.2. |
| P15 | Tables and graphs represent evaluations of the same function. | Correct calculations and coordinates. | P14, coordinate definitions. | Establish by construction, L2.4–L2.6. |
| P16 | Intermediate values can belong to continuous rules but not discrete counting rules. | Specified allowed inputs. | P14. | Explain with examples; formal continuity not proved here. |
| P17 | Slope is vertical change divided by horizontal change. | Non-zero horizontal change. | Differences and division. | Definition for a point pair, L3.2–L3.3. |
| P18 | Every non-vertical geometric straight line has constant slope. | Ordinary Cartesian geometry. | P17, geometric properties of similar triangles. | Motivate using change triangles; not proved here, L3.3. |
| P19 | Reversing both point orders preserves slope. | Non-zero horizontal change. | P17, signed arithmetic. | Derive by negating numerator and denominator, L3.3. |
| P20 | Horizontal slope is zero; vertical slope is undefined. | Distinct points on the line. | P10, P17. | Derive directly, L3.3. |
| P21 | A constant-rate rule defined at zero has form y = mx + b. | Output change equals m times any input change; output at zero is b. | Constant-rate definition, substitution and arithmetic. | Derive relative to zero, L3.5; does not depend on P18. |
| P22 | A rule y = mx + b has slope m between any two distinct inputs. | Non-zero input difference. | P08, P11, P17. | Derive by subtracting outputs and dividing by input change, L3.5. |
| P22a | The graph of an affine rule over the reals is a straight line, and every non-vertical straight line has such a rule. | Ordinary Cartesian geometry and real-valued coordinates. | Similar triangles and elementary coordinate geometry. | State the geometric correspondence; not proved here, L3.5. |
| P23 | The intercept of y = mx + b is b. | Rule evaluated at zero. | Substitution. | Derive directly, L3.5. |
| P24 | Two points with different input coordinates determine exactly one affine rule. | Finite real coordinates; distinct inputs. | P07, P08, P17, P22, P23. | Derive the unique m and b; verify both points, L3.6. Geometric interpretation uses P22a. |
| P25 | 4200 + 50(x − 200) = 50x − 5800. | Ordinary real arithmetic. | P11 and simplification. | Derive, L3.7. |
| P26 | An exact model evaluation need not equal an observation. | Model is an approximation of a physical relationship. | Model/observation distinction. | Demonstrate using recorded data, L3.7. |
| P27 | A subscript identifies an indexed entry. | Specified indexing convention and collection. | Variables and tables. | Notational convention, L4.2. |
| P28 | A valid indexed pair uses the same observation index. | Measurements aligned within one collection. | P27. | Establish by table construction, L4.3. |
| P29 | Missing data do not establish a value of zero. | Missing marker denotes unavailable information. | Observation definitions. | Data convention, L4.5. |
| P30 | There are 344 original and 342 complete four-measurement observations. | Repository dataset version. | Data source and missing-value interpretation. | Empirical fact; verify against the CSV, L4.5. |
| P31 | Python evaluates the right-hand expression before simple assignment. | Simple assignment syntax. | Python expressions. | Language semantics; demonstrate, L5.3. |
| P32 | Python lists use zero-based indexing. | Ordinary non-negative indices. | Lists. | Language convention, L5.5. |
| P33 | A simple for loop processes list entries in order. | Unchanged list; uninterrupted iteration. | Lists and assignment. | Language semantics; demonstrate, L5.7. |
| P34 | Floating-point calculations may differ from exact real arithmetic. | Standard Python floating-point behaviour. | Decimal values and approximate equality. | Demonstrate; representation details not proved here, L5.1–L5.2. |

### Non-circular dependency routes

Geometric route:

    Geometric straight line
        → similar-triangle property (not proved here)
        → constant slope
        → geometric interpretation of slope

Algebraic route:

    Defined constant-rate relationship
        → y = mx + b
        → constant slope by algebra

The geometric correspondence between these routes is stated separately in P22a. The algebraic derivation does not prove that a geometric line has constant slope.

### Derivation requirements

- State the purpose, assumptions and validity conditions.
- Explain every symbol before unexplained use.
- Use one substantive transformation per step.
- Establish L1.5 before solving equations requiring collection of like terms.
- Avoid subscripts before L4.
- Label deferred results "not proved here".
- Do not use a result to justify its own assumptions.

---

## 8. Python snippet register

Use the sequence Read → Predict → Run → Compare → Explain.

Run reveals verified **Expected output**; it does not execute Python. Technical implementation, accessibility, Reset and the optional Colab notebook follow CHARTER.md §§4 and 6 and the design specification.

No Python snippets are required before L5. L1 previews assignment verbally; L4 prepares the distinction between observation identifiers and positional indexing.

### PY01 — Values and output

```python
print(181, 39.1, "Adelie")
```

Expected output:

```
181 39.1 Adelie
```

Teaches integers, floating-point values, strings and printed output.

### PY02 — Arithmetic and precedence

```python
print(-3**2)
print((-3)**2)
print(8 / 2)
```

Expected output:

```
-9
9
4.0
```

Teaches exponentiation, unary minus, parentheses and division.

### PY03 — Calculation versus display

```python
3 + 4
print(5 + 2)
```

Expected output:

```
7
```

Teaches ordinary script output semantics. Explain that interactive environments may display unprinted expressions differently.

### PY04 — Assignment and reassignment

```python
mass = 3750
print(mass)
mass = mass + 250
print(mass)
```

Expected output:

```
3750
4000
```

Teaches execution order, variable state and reassignment. The changed value is illustrative, not a corrected observed measurement.

### PY05 — A list of observations

```python
lengths = [181, 186, 195]
print(lengths)
```

Expected output:

```
[181, 186, 195]
```

Teaches ordered collections and list display. All three entries are recorded flipper lengths.

### PY06 — Indexing

```python
lengths = [181, 186, 195]
print(lengths[0])
print(lengths[2])
```

Expected output:

```
181
195
```

Teaches zero-based indexing and position versus value.

### PY07 — A second function call

```python
lengths = [181, 186, 195]
print(len(lengths))
```

Expected output:

```
3
```

Teaches list length and nested function calls. Explain len(...) before using its output in print(...).

### PY08 — A mathematical formula in Python

```python
length = 186
print(50 * (length - 200) + 4200)
```

Expected output:

```
3500
```

Teaches translation and evaluation of the rounded penguin rule.

### PY09 — Looping through observations

```python
lengths = [181, 186, 195]

for length in lengths:
    print(length)
```

Expected output:

```
181
186
195
```

Teaches iteration order, the changing loop variable and indentation.

### PY10 — Applying the model repeatedly

```python
lengths = [181, 186, 195]

for length in lengths:
    print(50 * (length - 200) + 4200)
```

Expected output:

```
3250
3500
3950
```

Combines observations, a mathematical rule, arithmetic, iteration and output.

These are estimates, not observed masses.

### PY11 — A limitation of decimal computation

```python
print(0.1 + 0.2)
```

Expected output:

```
0.30000000000000004
```

Teaches limited floating-point precision without introducing computer number representation.

### Teaching order

The snippet IDs are stable identifiers, not mandatory presentation order.

Present PY11 after arithmetic and print have been introduced.

Within the lists section, teach PY05 and PY07 before PY06, consistent with L5.4–L5.5.

All eleven snippets and outputs were checked by Claude against Python 3.13.18. Recheck final rendered snippets after implementation, including indentation and output formatting.

---

## 9. Acceptance criteria

Book-wide requirements in CHARTER.md §§4 and 6 remain binding. The following checks concern Chapter 1 specifically.

### AC01 — Scope and outcomes

- [ ] All thirteen outcomes are addressed; every Level 2 outcome has corresponding assessment evidence.
- [ ] The approved five-lesson sequence is preserved.
- [ ] No deferred topic is required.
- [ ] The chapter is self-contained.

### AC02 — Teaching sequence

- [ ] Each lesson begins with a meaningful animated story and prerequisite retrieval.
- [ ] Each story uses one sentence per step and develops the formula or representation appearing in its final step.
- [ ] All major concepts progress through prediction, exploration, explanation and application.
- [ ] Every lesson includes worked examples, practice, meaningful transfer and exit retrieval.

### AC03 — Readiness

- [ ] Nine diagnostic items or approved equivalents cover the required prerequisite skills.
- [ ] R7 and R8 are explicitly marked as previews, not missing prerequisites.
- [ ] Other missed items lead to targeted refreshers and parallel questions.
- [ ] Learners can skip unnecessary repetitive prerequisite practice.
- [ ] Readiness does not establish mastery.

### AC04 — Mathematical correctness

- [ ] Symbols, operations and variables are introduced before unexplained use.
- [ ] Number classification permits overlapping membership.
- [ ] The natural-number convention includes zero and acknowledges the alternative.
- [ ] Precedence covers parentheses, powers, unary minus and equal-precedence operations.
- [ ] Equality, mathematical definition and Python assignment are distinguished.
- [ ] Equation transformations state their validity conditions.
- [ ] Collecting like terms and the distributive law precede equations requiring them.
- [ ] Horizontal and vertical slopes are correctly distinguished.
- [ ] Two-point construction requires distinct input coordinates.
- [ ] Physical variables, slopes and intercepts have correct units.
- [ ] The geometric and algebraic routes to constant slope remain logically separate.
- [ ] Every derivation follows its proof-register dependencies.
- [ ] Unproved results are explicitly identified.

### AC05 — Dataset and model integrity

- [ ] Repository data and licence documentation are used.
- [ ] Counts of 344 original and 342 complete observations are correct.
- [ ] Displayed observations match the CSV.
- [ ] Original identifiers survive sorting and filtering.
- [ ] Positional indices and original identifiers remain distinguishable.
- [ ] Missing values are not silently converted to zero.
- [ ] All paired measurements originate from the same observation.
- [ ] The penguin model is identified as a rounded approximation to the later fitted line.
- [ ] Fitting is not taught or implied to have been derived in this chapter.
- [ ] Observations, constructed examples and model estimates remain distinguishable.
- [ ] Scatter plots do not connect observations in arbitrary order.

### AC06 — Interactions

- [ ] Every registered interaction serves its stated objective.
- [ ] Predictions precede result revelation where appropriate.
- [ ] Graphical interactions have equivalent accessible alternatives.
- [ ] Interactions expose the registered misconceptions.
- [ ] Axis scaling does not misrepresent slope or other quantities.
- [ ] Accessibility and animation behaviour follow the charter and design specification.

### AC07 — Practice and assessment

- [ ] Practice progresses from supported to independent work.
- [ ] All registered misconceptions have revealing activities.
- [ ] Transfer differs meaningfully from worked examples.
- [ ] Mixed practice combines all five lessons.
- [ ] Correct answers and acceptable numerical tolerances are documented.
- [ ] Approximate graph readings receive suitable tolerances.
- [ ] Feedback, hints and self-marking follow the charter and design specification.

### AC08 — Python

- [ ] Every required Python feature is introduced before use.
- [ ] All snippets have valid syntax and indentation.
- [ ] Displayed output matches verified Python script output.
- [ ] Script and interactive-environment semantics are distinguished.
- [ ] No Python executes within the site.
- [ ] Run reveals output explicitly labelled "Expected output".
- [ ] Mathematical indexing, Python indexing and original identifiers are distinguished.
- [ ] Optional external execution is not required for chapter completion.

### AC09 — Voice and originality

- [ ] British English, short sentences and the approved tutor voice are used.
- [ ] No unexplained reasoning jumps remain.
- [ ] Analogies are distinguished from mathematical justifications.
- [ ] Exact results, approximations and modelling assumptions are distinguished.
- [ ] Explanations, examples and exercises are original.
- [ ] MML is used for coverage benchmarking, not as an explanation template.

### AC10 — Progress

- [ ] Encountered, Practised, Provisional mastery and Retained mastery follow CHARTER.md §§4 and 6 and the design specification.

### AC11 — Independent review and approval

Roles follow the revised charter, subject to Ammar's approval and merge.

- [ ] Ammar approves the chapter specification before lesson authoring.
- [ ] ChatGPT authors the lessons and learner-facing practice against the approved specification.
- [ ] Claude independently reviews mathematical correctness, teaching quality, prerequisites, notation and MML coverage.
- [ ] Claude independently authors and maintains hidden test problems.
- [ ] Hidden test problems remain unavailable to the chapter author.
- [ ] Claude builds the chapter within the site's design and implementation rules.
- [ ] Codex or OpenCode independently reviews the finished page and code.
- [ ] Dataset integrity and Python-output verification pass.
- [ ] Accessibility alternatives are tested.
- [ ] Ammar completes representative learning activities as the test learner.
- [ ] Review findings and learner feedback are resolved before release.

---

## 10. Decisions and open questions

### 10.1 Proposed chapter decisions

| ID | Decision |
|---|---|
| D01 | Retain the approved five-lesson order. |
| D02 | Include zero among natural numbers and acknowledge the alternative convention. |
| D03 | Teach number categories and precedence in L1 rather than assuming mastery. |
| D04 | Use targeted readiness remediation, with precedence questions treated as previews. |
| D05 | Use the rounded penguin model f(x) = 50x − 5800, explicitly related to the later fitted line. |
| D06 | Introduce slope without subscripts or delta notation. |
| D07 | Use one-based mathematical observation indexing. |
| D08 | Preserve original observation identifiers independently of current positions. |
| D09 | Use f(xᵢ) for predictions; defer additional prediction notation. |
| D10 | Concentrate Python instruction in L5. |
| D11 | Include a brief floating-point limitation example. |
| D12 | Follow book-wide outcome-level progress conventions. |
| D13 | Separate geometric straight-line properties from the algebraic derivation of constant-rate rules. |
| D14 | Teach collecting like terms and the distributive law explicitly before dependent equation solving. |

### 10.2 Open questions

No blocking chapter-specific questions remain.

Book-wide implementation decisions, including retained-mastery intervals, assessment evidence storage and notebook organisation, belong in the design specification.

### 10.3 Verification status

Claude has verified the five displayed penguin observations against `data/penguins.csv`, the fitted regression coefficients against the complete observations, and all eleven Python outputs against Python 3.13.18.

The revised proof register separates the geometric and algebraic arguments and explicitly identifies the deferred geometric justification.

The revised role allocation follows the pending charter amendment communicated by Claude; its merge status has not been independently verified by the author.

### 10.4 Approval gate

Do not author the lessons or implement Chapter 1 until Ammar approves this specification.

After approval, material changes to scope, notation, dependencies, mathematical results or the recurring model must follow the project's established decision process.
