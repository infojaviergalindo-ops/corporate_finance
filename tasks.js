// Task generators for Corporate Finance Lab.
// Each generator returns { text, fields, answers, hint, steps }.
// Rates are stored in percent units (9.46 means 9.46%).
// "dec" = decimals the answer must be given to (rates 4, other results 2).
(function () {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const int = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = (arr) => arr[int(0, arr.length - 1)];
  const r2 = (x) => x.toFixed(2);
  const r4 = (x) => x.toFixed(4);

  const TOPICS = {
    wacc: "WACC",
    capm: "CAPM and cost of equity",
    relever: "Betas and relevering",
    npv: "NPV and IRR",
    apv: "APV and tax shields",
    kd: "Cost of debt and default",
    firm: "Firm and equity value",
    ri: "Residual income",
    event: "Event studies",
    dupont: "ROE and DuPont",
  };

  // Bisection solver for the IRR of conventional cash flows.
  function irr(I0, cfs) {
    const npv = (r) => -I0 + cfs.reduce((s, cf, i) => s + cf / Math.pow(1 + r, i + 1), 0);
    let lo = -0.9, hi = 5;
    for (let i = 0; i < 200; i++) {
      const mid = (lo + hi) / 2;
      if (npv(mid) > 0) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  const TASKS = [
    // ---------- Level 1 ----------
    {
      id: "wacc", topic: "wacc", level: 1,
      title: "Weighted average cost of capital",
      gen() {
        const dv = pick([20, 25, 30, 35, 40, 45]);
        const rE = int(8, 14);
        const rD = int(3, 7);
        const tax = pick([20, 25, 30, 35]);
        const wE = 1 - dv / 100;
        const wD = dv / 100;
        const w = wE * rE + wD * rD * (1 - tax / 100);
        return {
          text: `A firm has a debt-to-value ratio D/V of ${dv}%, a cost of equity r_E of ${rE}%, a pre-tax cost of debt r_D of ${rD}% and a corporate tax rate of ${tax}%. Compute the WACC.`,
          fields: [{ key: "wacc", label: "WACC", unit: "%", dec: 4 }],
          answers: { wacc: w },
          hint: "WACC = (E/V)·r_E + (D/V)·r_D·(1 − τ). Note that E/V = 1 − D/V.",
          steps: [
            `E/V = 1 − ${wD.toFixed(2)} = ${wE.toFixed(2)}`,
            `WACC = ${wE.toFixed(2)} × ${rE}% + ${wD.toFixed(2)} × ${rD}% × (1 − ${(tax / 100).toFixed(2)})`,
            `WACC = ${r4(w)}%`,
          ],
        };
      },
    },
    {
      id: "capm", topic: "capm", level: 1,
      title: "Cost of equity with CAPM",
      gen() {
        const rF = int(1, 4);
        const mrp = int(4, 7);
        const beta = pick([0.6, 0.8, 1.1, 1.2, 1.4, 1.5]);
        const rE = rF + beta * mrp;
        return {
          text: `The risk-free rate is ${rF}%, the market risk premium is ${mrp}% and the equity beta is ${beta.toFixed(2)}. Compute the cost of equity r_E using CAPM.`,
          fields: [{ key: "rE", label: "r_E", unit: "%", dec: 4 }],
          answers: { rE },
          hint: "CAPM: r_E = r_F + β_E · (E[r_M] − r_F). The market risk premium is E[r_M] − r_F.",
          steps: [
            `r_E = ${rF}% + ${beta.toFixed(2)} × ${mrp}%`,
            `r_E = ${r4(rE)}%`,
          ],
        };
      },
    },
    {
      id: "dupont", topic: "dupont", level: 1,
      title: "ROE with the DuPont decomposition",
      gen() {
        const NI = int(10, 50);
        const sales = int(200, 600);
        const assets = int(300, 900);
        const equity = Math.round(assets * rnd(0.3, 0.7));
        const margin = NI / sales;
        const turnover = sales / assets;
        const mult = assets / equity;
        const roe = NI / equity;
        return {
          text: `A company reports net income of €${NI}m, sales of €${sales}m, total assets of €${assets}m and book equity of €${equity}m. Compute ROE (in %) using the DuPont decomposition.`,
          fields: [{ key: "roe", label: "ROE", unit: "%", dec: 4 }],
          answers: { roe: roe * 100 },
          hint: "ROE = net margin × asset turnover × equity multiplier, where the equity multiplier is Assets / E.",
          steps: [
            `Net margin = ${NI} / ${sales} = ${margin.toFixed(4)}`,
            `Asset turnover = ${sales} / ${assets} = ${turnover.toFixed(4)}`,
            `Equity multiplier = ${assets} / ${equity} = ${mult.toFixed(4)}`,
            `ROE = ${margin.toFixed(4)} × ${turnover.toFixed(4)} × ${mult.toFixed(4)} = ${r4(roe * 100)}%`,
          ],
        };
      },
    },

    // ---------- Level 2 ----------
    {
      id: "relever", topic: "relever", level: 2,
      title: "Equity beta from the asset beta",
      gen() {
        const bOA = pick([0.6, 0.7, 0.8, 0.9, 1.0]);
        const DE = pick([0.25, 0.5, 0.75, 1.0]);
        const tax = pick([20, 25, 30]);
        const regime = pick(["A1", "A2"]);
        const mult = regime === "A1" ? 1 + (1 - tax / 100) * DE : 1 + DE;
        const bE = mult * bOA;
        const assumption = regime === "A1"
          ? "A1: the debt is perpetual and fixed, so the tax shield τ·D is as safe as the debt (β_TXS = 0)."
          : "A2: the debt is rebalanced with the operating assets, so the tax shield has the same beta as the operating assets (β_TXS = β_OA).";
        return {
          text: `An unlevered asset has an asset beta β_OA of ${bOA.toFixed(2)}, a debt-to-equity ratio D/E of ${(DE * 100).toFixed(0)}%, a tax rate of ${tax}% and debt with beta zero. ${assumption} Compute the equity beta β_E.`,
          fields: [{ key: "bE", label: "β_E", unit: "", dec: 2 }],
          answers: { bE },
          hint: "General relevering: β_E = (OA/E)·β_OA − (D/E)·β_D + (TXS/E)·β_TXS. With β_D = 0, the value of operating assets is OA = E + D − TXS. Under A1, TXS = τD and β_TXS = 0. Under A2, TXS = τD and β_TXS = β_OA.",
          steps: regime === "A1"
            ? [
                `OA = E + D − τD, so OA/E = 1 + (1 − τ)·D/E = 1 + ${(1 - tax / 100).toFixed(2)} × ${DE.toFixed(2)} = ${mult.toFixed(4)}`,
                `β_E = ${mult.toFixed(4)} × ${bOA.toFixed(2)} = ${r4(bE)}`,
              ]
            : [
                `(OA + TXS)/E = (E + D)/E = 1 + D/E = 1 + ${DE.toFixed(2)} = ${mult.toFixed(4)}`,
                `β_E = ${mult.toFixed(4)} × ${bOA.toFixed(2)} = ${r4(bE)}`,
              ],
        };
      },
    },
    {
      id: "npv", topic: "npv", level: 2,
      title: "NPV and IRR of a project",
      gen() {
        const I0 = pick([100, 120, 150, 200]);
        const cfs = [
          Math.round(I0 * rnd(0.3, 0.5)),
          Math.round(I0 * rnd(0.3, 0.5)),
          Math.round(I0 * rnd(0.3, 0.5)),
        ];
        const rate = pick([8, 10, 12]);
        const npv = -I0 + cfs.reduce((s, cf, i) => s + cf / Math.pow(1 + rate / 100, i + 1), 0);
        const irrVal = irr(I0, cfs) * 100;
        return {
          text: `A project costs €${I0}m today (year 0). It produces cash flows of €${cfs[0]}m, €${cfs[1]}m and €${cfs[2]}m at the end of years 1, 2 and 3. The cost of capital is ${rate}%. Compute the NPV (in €m) and the IRR (in %).`,
          fields: [
            { key: "npv", label: "NPV", unit: "€m", dec: 2 },
            { key: "irr", label: "IRR", unit: "%", dec: 4 },
          ],
          answers: { npv, irr: irrVal },
          hint: "NPV = −I0 + Σ CF_t / (1 + r)^t. The IRR is the rate r that makes the NPV equal zero.",
          steps: [
            `NPV = −${I0} + ${cfs[0]}/${(1 + rate / 100).toFixed(2)} + ${cfs[1]}/${(1 + rate / 100).toFixed(2)}² + ${cfs[2]}/${(1 + rate / 100).toFixed(2)}³`,
            `NPV = ${r2(npv)}`,
            `IRR: solve −${I0} + ${cfs[0]}/(1+IRR) + ${cfs[1]}/(1+IRR)² + ${cfs[2]}/(1+IRR)³ = 0`,
            `IRR = ${r4(irrVal)}%`,
          ],
        };
      },
    },
    {
      id: "firm", topic: "firm", level: 2,
      title: "Firm value with the Gordon growth model",
      gen() {
        const fcf = int(10, 50);
        const w = pick([8, 9, 10, 11]);
        const g = pick([1, 2, 3]);
        const D = pick([100, 150, 200, 300]);
        const V = fcf / ((w - g) / 100);
        const E = V - D;
        return {
          text: `A firm expects a free cash flow to the unlevered firm of €${fcf}m next year, growing at ${g}% per year forever. Its WACC is ${w}% and its debt is €${D}m. Compute the firm value V (in €m) and the equity value (in €m).`,
          fields: [
            { key: "V", label: "Firm value V", unit: "€m", dec: 2 },
            { key: "E", label: "Equity value E", unit: "€m", dec: 2 },
          ],
          answers: { V, E },
          hint: "V = FCF_1 / (WACC − g). Equity value is the firm value minus debt.",
          steps: [
            `V = ${fcf} / (${w}% − ${g}%) = ${fcf} / ${((w - g) / 100).toFixed(2)}`,
            `V = ${r2(V)}`,
            `E = V − D = ${r2(V)} − ${D} = ${r2(E)}`,
          ],
        };
      },
    },
    {
      id: "ri", topic: "ri", level: 2,
      title: "Firm value with residual income",
      gen() {
        const bv0 = int(200, 500);
        const rE = pick([8, 9, 10]);
        const ni = Math.round(bv0 * rnd(0.12, 0.16));
        const ri = ni - (rE / 100) * bv0;
        const V = bv0 + ri / (rE / 100);
        return {
          text: `A company has book equity of €${bv0}m at the start of the year and expects net income of €${ni}m every year, forever. Its cost of equity is ${rE}%. Assume clean surplus and no change in residual income. Compute the equity value (in €m) with the residual income model.`,
          fields: [{ key: "V", label: "Equity value", unit: "€m", dec: 2 }],
          answers: { V },
          hint: "Residual income: RI = NI − r_E · BV_{t−1}. With constant RI forever, the value is BV_0 + RI / r_E.",
          steps: [
            `RI = ${ni} − ${rE}% × ${bv0} = ${r2(ri)}`,
            `V = ${bv0} + ${r2(ri)} / ${rE}% = ${r2(V)}`,
          ],
        };
      },
    },

    // ---------- Level 3 ----------
    {
      id: "apv", topic: "apv", level: 3,
      title: "Adjusted present value with fixed debt",
      gen() {
        const fcf = int(10, 30);
        const rOA = pick([8, 9, 10, 11, 12]);
        const g = pick([1, 2, 3]);
        const tax = pick([20, 25, 30]);
        const D = pick([50, 100, 150, 200]);
        const VU = fcf / ((rOA - g) / 100);
        const PVTS = (tax / 100) * D;
        const VL = VU + PVTS;
        return {
          text: `An unlevered firm expects a free cash flow of €${fcf}m next year, growing at ${g}% per year forever. Its cost of unlevered capital r_OA is ${rOA}%. It has permanent debt of €${D}m with a tax rate of ${tax}%. Use APV to compute the value of the levered firm V_L (in €m).`,
          fields: [{ key: "VL", label: "V_L", unit: "€m", dec: 2 }],
          answers: { VL },
          hint: "APV: V_L = V_U + PV(tax shields). With permanent fixed debt, PV(τ·r_D·D / r_D) = τ·D.",
          steps: [
            `V_U = ${fcf} / (${rOA}% − ${g}%) = ${r2(VU)}`,
            `PV(tax shields) = ${tax}% × ${D} = ${r2(PVTS)}`,
            `V_L = ${r2(VU)} + ${r2(PVTS)} = ${r2(VL)}`,
          ],
        };
      },
    },
    {
      id: "kd", topic: "kd", level: 3,
      title: "Expected return on debt with default risk",
      gen() {
        const y = pick([4, 5, 6, 7]);
        const p = pick([1, 2, 3, 4]);
        const lgd = pick([40, 50, 60]);
        const rD = ((1 + y / 100) * (1 - (p / 100) * (lgd / 100)) - 1) * 100;
        return {
          text: `A bond has a yield to maturity of ${y}%. The annual probability of default is ${p}% and the loss given default is ${lgd}%. Compute the expected return on debt r_D (in %) for one period.`,
          fields: [{ key: "rD", label: "Expected return on debt", unit: "%", dec: 4 }],
          answers: { rD },
          hint: "The expected payoff per unit of face value is (1 + y) × (1 − p·LGD). The expected return is that payoff minus 1.",
          steps: [
            `Expected payoff = (1 + ${y}%) × (1 − ${p}% × ${lgd}%) = ${(1 + y / 100).toFixed(2)} × ${(1 - (p / 100) * (lgd / 100)).toFixed(4)}`,
            `r_D = expected payoff − 1 = ${r4(rD)}%`,
          ],
        };
      },
    },
    {
      id: "event", topic: "event", level: 3,
      title: "Cumulative abnormal return and t-statistic",
      gen() {
        const ar = [int(-30, 30) / 10, int(-30, 30) / 10, int(-30, 30) / 10];
        const sigma = pick([1.0, 1.2, 1.5]);
        const car = ar[0] + ar[1] + ar[2];
        const se = sigma * Math.sqrt(3);
        const t = car / se;
        return {
          text: `Abnormal returns (in %) on days −1, 0 and +1 around an announcement are ${ar[0].toFixed(1)}, ${ar[1].toFixed(1)} and ${ar[2].toFixed(1)}. The estimated standard deviation of daily abnormal returns is ${sigma.toFixed(1)}%. Compute the CAR(−1,+1) (in %) and its t-statistic. Use the standard error σ·√d with d = 3.`,
          fields: [
            { key: "car", label: "CAR(−1,+1)", unit: "%", dec: 2 },
            { key: "t", label: "t-statistic", unit: "", dec: 2 },
          ],
          answers: { car, t },
          hint: "CAR = sum of the daily abnormal returns. Its standard error is σ·√d, so t = CAR / (σ·√d).",
          steps: [
            `CAR = ${ar[0].toFixed(1)} + ${ar[1].toFixed(1)} + ${ar[2].toFixed(1)} = ${r2(car)}%`,
            `SE(CAR) = ${sigma.toFixed(1)} × √3 = ${se.toFixed(4)}`,
            `t = ${r2(car)} / ${se.toFixed(4)} = ${r2(t)}`,
          ],
        };
      },
    },
  ];

  window.CF_TOPICS = TOPICS;
  window.CF_TASKS = TASKS;
})();
