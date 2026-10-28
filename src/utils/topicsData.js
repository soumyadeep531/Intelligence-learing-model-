export const TOPICS_DATA = {
  'Compounding Interest': {
    title: 'Compounding Interest',
    description: 'Calculate amount, compound interest, rates, and time periods.',
    subtopics: [
      {
        id: 'ci-amount',
        name: 'Compound Amount',
        formula: 'A = P\\left(1 + \\frac{R}{100}\\right)^n',
        variables: [
          { sym: 'A', desc: 'Final Amount after n periods' },
          { sym: 'P', desc: 'Principal (initial money invested/borrowed)' },
          { sym: 'R', desc: 'Annual Interest Rate (%)' },
          { sym: 'n', desc: 'Time Period (number of years)' }
        ],
        takeaways: [
          'Compounding calculates interest on both the initial principal and previous accumulated interest.',
          'Amount (A) represents total future value including principal.',
          'Compound interest grows exponentially with time (n) compared to linear simple interest.'
        ]
      },
      {
        id: 'ci-interest',
        name: 'Compound Interest (CI)',
        formula: 'CI = A - P = P\\left[\\left(1 + \\frac{R}{100}\\right)^n - 1\\right]',
        variables: [
          { sym: 'CI', desc: 'Total Compound Interest accrued' },
          { sym: 'A', desc: 'Total accumulated Amount' },
          { sym: 'P', desc: 'Original Principal' }
        ],
        takeaways: [
          'CI is the net interest earned: CI = Amount (A) - Principal (P).',
          'For the very first year with annual compounding, Simple Interest equals Compound Interest.'
        ]
      },
      {
        id: 'ci-half-yearly',
        name: 'Half-Yearly Compounding',
        formula: 'A = P\\left(1 + \\frac{R}{200}\\right)^{2n}',
        variables: [
          { sym: 'R/2', desc: 'Half-yearly interest rate (R ÷ 2)' },
          { sym: '2n', desc: 'Number of half-year compounding periods (n × 2)' },
          { sym: 'P', desc: 'Principal amount' }
        ],
        takeaways: [
          'When compounded semi-annually: halve the rate (R/2) and double the number of periods (2n).',
          'More frequent compounding periods yield higher overall returns for the same nominal rate.'
        ]
      },
      {
        id: 'ci-depreciation',
        name: 'Depreciation & Decay',
        formula: 'V = V_0\\left(1 - \\frac{R}{100}\\right)^n',
        variables: [
          { sym: 'V', desc: 'Depreciated value after n years' },
          { sym: 'V₀', desc: 'Initial value or starting population' },
          { sym: 'R', desc: 'Rate of depreciation / decrease per period (%)' },
          { sym: 'n', desc: 'Number of years / periods' }
        ],
        takeaways: [
          'Use a negative sign (- R/100) when a physical value or population decreases over time.',
          'Standard formula used for machinery, vehicle resale valuation, and population decay.'
        ]
      },
      {
        id: 'si-compare',
        name: 'Simple Interest Comparison',
        formula: 'SI = \\frac{P \\times R \\times T}{100}, \\quad \\text{Diff}_{2\\text{yr}} = P\\left(\\frac{R}{100}\\right)^2',
        variables: [
          { sym: 'SI', desc: 'Simple Interest accrued' },
          { sym: 'P', desc: 'Principal amount' },
          { sym: 'R', desc: 'Annual Interest Rate (%)' },
          { sym: 'T', desc: 'Time in years' }
        ],
        takeaways: [
          'Simple Interest principal remains constant; interest does not earn interest.',
          'The difference between CI and SI for 2 years is always P(R/100)².'
        ]
      }
    ]
  },
  'Algebra Basics': {
    title: 'Algebraic Expressions & Identities',
    description: 'Standard algebraic identities, expansions, and factorizations.',
    subtopics: [
      {
        id: 'alg-id-1',
        name: 'Square of Sum (a + b)²',
        formula: '(a + b)^2 = a^2 + 2ab + b^2',
        variables: [
          { sym: 'a, b', desc: 'First and second algebraic terms' },
          { sym: '2ab', desc: 'Middle cross-product term' }
        ],
        takeaways: [
          '(a + b)² is NOT equal to a² + b²; always remember the middle term +2ab.',
          'Example: (x + 4)² = x² + 2(x)(4) + 4² = x² + 8x + 16.'
        ]
      },
      {
        id: 'alg-id-2',
        name: 'Square of Difference (a - b)²',
        formula: '(a - b)^2 = a^2 - 2ab + b^2',
        variables: [
          { sym: 'a, b', desc: 'Binomial terms' },
          { sym: '-2ab', desc: 'Subtracted middle product term' }
        ],
        takeaways: [
          'The last term (+b²) is positive because (-b)² = +b².',
          'Example: (2y - 3)² = 4y² - 12y + 9.'
        ]
      },
      {
        id: 'alg-id-3',
        name: 'Difference of Squares',
        formula: 'a^2 - b^2 = (a + b)(a - b)',
        variables: [
          { sym: 'a²', desc: 'First squared term' },
          { sym: 'b²', desc: 'Second squared term' }
        ],
        takeaways: [
          'Difference of two squares factors into sum and difference conjugate pairs.',
          'Super useful for fast mental math: e.g. 51² - 49² = (51+49)(51-49) = 100 × 2 = 200.'
        ]
      },
      {
        id: 'alg-id-4',
        name: 'Product Form (x + a)(x + b)',
        formula: '(x + a)(x + b) = x^2 + (a + b)x + ab',
        variables: [
          { sym: 'x', desc: 'Common variable' },
          { sym: 'a, b', desc: 'Constant numbers or terms' }
        ],
        takeaways: [
          'The coefficient of x is the sum (a + b); the constant term is the product (ab).',
          'Fundamental tool used for factoring quadratic trinomials.'
        ]
      }
    ]
  },
  'Linear Equations': {
    title: 'Linear Equations in One Variable',
    description: 'Solve equations with variables on one or both sides and rational forms.',
    subtopics: [
      {
        id: 'le-single-var',
        name: 'Standard 1-Variable',
        formula: 'ax + b = c \\implies ax = c - b \\implies x = \\frac{c - b}{a}',
        variables: [
          { sym: 'x', desc: 'Unknown variable to solve for' },
          { sym: 'a', desc: 'Coefficient of x (a ≠ 0)' },
          { sym: 'b, c', desc: 'Constant numbers' }
        ],
        takeaways: [
          'Transpose constant terms to the opposite side by flipping their sign (+ becomes -, - becomes +).',
          'Divide both sides by the variable coefficient to isolate x.'
        ]
      },
      {
        id: 'le-both-sides',
        name: 'Variables on Both Sides',
        formula: 'ax + b = cx + d \\implies (a - c)x = d - b',
        variables: [
          { sym: 'a, c', desc: 'Coefficients of x on LHS and RHS' },
          { sym: 'b, d', desc: 'Constants on LHS and RHS' }
        ],
        takeaways: [
          'Gather all variable terms on one side (LHS) and all constant numbers on the other side (RHS).',
          'Always verify by plugging your solved x value back into the original equation.'
        ]
      },
      {
        id: 'le-cross-mult',
        name: 'Cross-Multiplication Form',
        formula: '\\frac{ax + b}{cx + d} = \\frac{p}{q} \\implies q(ax + b) = p(cx + d)',
        variables: [
          { sym: 'ax + b', desc: 'Numerator polynomial' },
          { sym: 'cx + d', desc: 'Denominator polynomial (cx + d ≠ 0)' },
          { sym: 'p/q', desc: 'Rational constant fraction' }
        ],
        takeaways: [
          'Multiply numerator of LHS by denominator of RHS, and set equal to denominator of LHS times numerator of RHS.',
          'Expand all parentheses before grouping like terms.'
        ]
      }
    ]
  },
  'Geometry': {
    title: 'Geometry & Mensuration',
    description: 'Perimeter, area, surface area, and volume of 2D and 3D shapes.',
    subtopics: [
      {
        id: 'geo-triangle',
        name: 'Triangle Area & Angles',
        formula: 'A = \\frac{1}{2} \\times b \\times h, \\quad \\angle A + \\angle B + \\angle C = 180^\\circ',
        variables: [
          { sym: 'b', desc: 'Base length of the triangle' },
          { sym: 'h', desc: 'Perpendicular altitude / height' },
          { sym: '∠A, ∠B, ∠C', desc: 'Interior angles summing to 180°' }
        ],
        takeaways: [
          'Triangle area is half the product of base and perpendicular height.',
          'The sum of interior angles in any Euclidean triangle is always 180°.'
        ]
      },
      {
        id: 'geo-circle',
        name: 'Circle Area & Perimeter',
        formula: 'A = \\pi r^2, \\quad C = 2\\pi r = \\pi d',
        variables: [
          { sym: 'r', desc: 'Radius of the circle' },
          { sym: 'd', desc: 'Diameter of the circle (d = 2r)' },
          { sym: 'π', desc: 'Pi constant (≈ 3.14159 or 22/7)' }
        ],
        takeaways: [
          'Circumference measures the outer boundary length; Area measures total enclosed space.',
          'If the radius is doubled, circumference doubles (2×) while area quadruples (4×).'
        ]
      },
      {
        id: 'geo-trapezium',
        name: 'Area of Trapezium',
        formula: 'A = \\frac{1}{2}(a + b) \\times h',
        variables: [
          { sym: 'a, b', desc: 'Lengths of the parallel sides (bases)' },
          { sym: 'h', desc: 'Perpendicular height between parallel sides' }
        ],
        takeaways: [
          'Area equals the average of the two parallel sides multiplied by the perpendicular distance.',
          'Ensure you use the perpendicular height, not the slant side length.'
        ]
      },
      {
        id: 'geo-cylinder',
        name: 'Cylinder Surface Area & Volume',
        formula: 'V = \\pi r^2 h, \\quad TSA = 2\\pi r(r + h), \\quad CSA = 2\\pi r h',
        variables: [
          { sym: 'r', desc: 'Radius of circular base' },
          { sym: 'h', desc: 'Height of cylinder' },
          { sym: 'CSA', desc: 'Curved Surface Area' },
          { sym: 'TSA', desc: 'Total Surface Area (CSA + 2 circular lids)' }
        ],
        takeaways: [
          'Volume of any right regular prism/cylinder = Base Area × Height = πr²h.',
          'Total Surface Area includes curved wall + top circle + bottom circle.'
        ]
      },
      {
        id: 'geo-polygons',
        name: 'Polygon Angle Sum',
        formula: 'S = (n - 2) \\times 180^\\circ, \\quad \\text{Each Ext Angle} = \\frac{360^\\circ}{n}',
        variables: [
          { sym: 'n', desc: 'Number of polygon sides (n ≥ 3)' },
          { sym: 'S', desc: 'Sum of all interior angles' }
        ],
        takeaways: [
          'The sum of exterior angles of ANY convex polygon is always 360°.',
          'For a regular n-gon, each interior angle = (n - 2) × 180° / n.'
        ]
      }
    ]
  },
  'Fractions': {
    title: 'Fractions & Rational Numbers',
    description: 'Arithmetic operations, reciprocals, and properties of rational numbers.',
    subtopics: [
      {
        id: 'frac-add-sub',
        name: 'Add / Subtract Fractions',
        formula: '\\frac{a}{b} \\pm \\frac{c}{d} = \\frac{ad \\pm bc}{bd}',
        variables: [
          { sym: 'a, c', desc: 'Numerators' },
          { sym: 'b, d', desc: 'Denominators (non-zero)' },
          { sym: 'bd', desc: 'Common denominator' }
        ],
        takeaways: [
          'You must find a common denominator (LCM) before adding or subtracting numerators.',
          'Always simplify fractions to lowest irreducible terms by dividing by GCD.'
        ]
      },
      {
        id: 'frac-mult-div',
        name: 'Multiply & Divide',
        formula: '\\frac{a}{b} \\times \\frac{c}{d} = \\frac{a \\times c}{b \\times d}, \\quad \\frac{a}{b} \\div \\frac{c}{d} = \\frac{a \\cdot d}{b \\cdot c}',
        variables: [
          { sym: 'a/b', desc: 'First fraction' },
          { sym: 'c/d', desc: 'Second fraction (divisor, c ≠ 0)' }
        ],
        takeaways: [
          'To multiply fractions: multiply numerators together and denominators together.',
          'To divide fractions: invert the second fraction (find reciprocal) and multiply.'
        ]
      }
    ]
  },
  'Exponents and Powers': {
    title: 'Exponents and Powers',
    description: 'Laws of exponents, negative powers, and scientific standard notation.',
    subtopics: [
      {
        id: 'exp-laws',
        name: 'Product & Quotient Rules',
        formula: 'a^m \\times a^n = a^{m+n}, \\quad \\frac{a^m}{a^n} = a^{m-n}',
        variables: [
          { sym: 'a', desc: 'Base (non-zero)' },
          { sym: 'm, n', desc: 'Exponents / Powers' }
        ],
        takeaways: [
          'When multiplying expressions with the same base, add their exponents.',
          'When dividing expressions with the same base, subtract exponent of divisor from dividend.'
        ]
      },
      {
        id: 'exp-power-neg',
        name: 'Power of Power & Negative Powers',
        formula: '(a^m)^n = a^{m \\cdot n}, \\quad a^{-n} = \\frac{1}{a^n}, \\quad a^0 = 1',
        variables: [
          { sym: 'a⁻ⁿ', desc: 'Reciprocal of aⁿ' },
          { sym: 'a⁰', desc: 'Any non-zero base raised to power 0 equals 1' }
        ],
        takeaways: [
          'A negative exponent means taking the reciprocal: 3⁻² = 1/3² = 1/9.',
          'Raising a power to another power multiplies the exponents: (a²)³ = a⁶.'
        ]
      }
    ]
  },
  'Direct and Inverse Proportions': {
    title: 'Direct and Inverse Proportions',
    description: 'Relationships where quantities scale together or inversely.',
    subtopics: [
      {
        id: 'prop-direct',
        name: 'Direct Proportion',
        formula: '\\frac{x_1}{y_1} = \\frac{x_2}{y_2} \\implies \\frac{x}{y} = k',
        variables: [
          { sym: 'x, y', desc: 'Directly proportional quantities' },
          { sym: 'k', desc: 'Constant of direct proportionality' }
        ],
        takeaways: [
          'In direct proportion, as x increases, y increases at the same constant ratio (x/y = k).',
          'Example: Quantity of items purchased vs total cost.'
        ]
      },
      {
        id: 'prop-inverse',
        name: 'Inverse Proportion',
        formula: 'x_1 \\cdot y_1 = x_2 \\cdot y_2 \\implies x \\cdot y = k',
        variables: [
          { sym: 'x, y', desc: 'Inversely proportional variables' },
          { sym: 'k', desc: 'Constant product' }
        ],
        takeaways: [
          'In inverse proportion, as x increases, y decreases such that their product (x · y) is constant.',
          'Example: Number of workers vs time required to complete a task.'
        ]
      }
    ]
  }
};

export const TOPIC_NAMES = Object.keys(TOPICS_DATA);

export const getTopicData = (topicName) => {
  return TOPICS_DATA[topicName] || TOPICS_DATA['Compounding Interest'];
};
