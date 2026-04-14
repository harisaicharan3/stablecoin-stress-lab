const scenarioControls = [
  {
    id: "redemptionShock",
    label: "Redemption Shock",
    description: "How aggressively holders rush for exits in a single liquidity event.",
    min: 0,
    max: 100,
    value: 35,
  },
  {
    id: "reserveQuality",
    label: "Reserve Quality",
    description: "Treasuries and cash score high. Opaque paper and weak collateral score low.",
    min: 0,
    max: 100,
    value: 78,
  },
  {
    id: "liquidityDepth",
    label: "Market Liquidity",
    description: "Deep secondary markets reduce slippage during redemptions and arbitrage.",
    min: 0,
    max: 100,
    value: 68,
  },
  {
    id: "regulatoryPressure",
    label: "Regulatory Pressure",
    description: "Banking friction, enforcement actions, or off-ramp restrictions raise stress.",
    min: 0,
    max: 100,
    value: 30,
  },
  {
    id: "oracleIntegrity",
    label: "Oracle Integrity",
    description: "Weak or manipulated price feeds can destabilize overcollateralized systems.",
    min: 0,
    max: 100,
    value: 74,
  },
  {
    id: "confidence",
    label: "Market Confidence",
    description: "Narrative and trust. When this falls, reflexive selling accelerates fast.",
    min: 0,
    max: 100,
    value: 72,
  },
];

const stablecoins = [
  {
    id: "usdc",
    name: "USD Coin",
    type: "fiat-backed",
    summary: "High-quality reserve profile, but still exposed to banking rails and regulatory chokepoints.",
    factors: {
      redemptionShock: 0.24,
      reserveQuality: -0.34,
      liquidityDepth: -0.18,
      regulatoryPressure: 0.28,
      oracleIntegrity: 0.02,
      confidence: -0.3,
    },
    baseRisk: 26,
  },
  {
    id: "dai",
    name: "DAI",
    type: "crypto-backed",
    summary: "Resilient through overcollateralization, but sensitive to collateral volatility and oracle quality.",
    factors: {
      redemptionShock: 0.28,
      reserveQuality: -0.12,
      liquidityDepth: -0.1,
      regulatoryPressure: 0.15,
      oracleIntegrity: 0.3,
      confidence: -0.22,
    },
    baseRisk: 34,
  },
  {
    id: "frax",
    name: "FRAX-style Hybrid",
    type: "fractional / hybrid",
    summary: "Capital-efficient in calm markets, but reflexive dynamics can steepen under stress.",
    factors: {
      redemptionShock: 0.34,
      reserveQuality: -0.14,
      liquidityDepth: -0.14,
      regulatoryPressure: 0.18,
      oracleIntegrity: 0.18,
      confidence: -0.34,
    },
    baseRisk: 48,
  },
  {
    id: "lusd",
    name: "LUSD-style",
    type: "ETH-collateralized",
    summary: "Strong censorship resistance and simple design, but thinner liquidity can widen dislocations.",
    factors: {
      redemptionShock: 0.22,
      reserveQuality: -0.1,
      liquidityDepth: -0.06,
      regulatoryPressure: 0.06,
      oracleIntegrity: 0.24,
      confidence: -0.16,
    },
    baseRisk: 38,
  },
  {
    id: "usdt",
    name: "Tether-style",
    type: "offshore reserve-backed",
    summary: "Huge market depth helps, but trust discount and reserve opacity amplify confidence shocks.",
    factors: {
      redemptionShock: 0.18,
      reserveQuality: -0.22,
      liquidityDepth: -0.26,
      regulatoryPressure: 0.26,
      oracleIntegrity: 0.02,
      confidence: -0.38,
    },
    baseRisk: 42,
  },
  {
    id: "algo",
    name: "Algorithmic",
    type: "reflexive / unbacked",
    summary: "Most fragile structure. Confidence loss compounds into supply-demand collapse quickly.",
    factors: {
      redemptionShock: 0.46,
      reserveQuality: -0.04,
      liquidityDepth: -0.04,
      regulatoryPressure: 0.12,
      oracleIntegrity: 0.16,
      confidence: -0.52,
    },
    baseRisk: 66,
  },
];

const state = Object.fromEntries(
  scenarioControls.map((control) => [control.id, control.value])
);

const sliderGrid = document.getElementById("sliderGrid");
const coinGrid = document.getElementById("coinGrid");
const mostExposed = document.getElementById("mostExposed");
const mostDefensible = document.getElementById("mostDefensible");
const contagionPath = document.getElementById("contagionPath");
const scenarioHeat = document.getElementById("scenarioHeat");
const scenarioHeatBar = document.getElementById("scenarioHeatBar");
const scenarioNarrative = document.getElementById("scenarioNarrative");
const resetButton = document.getElementById("resetButton");

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function riskTone(score) {
  if (score < 35) return { label: "Resilient", color: "var(--accent)" };
  if (score < 60) return { label: "Vulnerable", color: "var(--warn)" };
  return { label: "Fragile", color: "var(--danger)" };
}

function weightedScenarioHeat() {
  const heat =
    state.redemptionShock * 0.23 +
    (100 - state.reserveQuality) * 0.22 +
    (100 - state.liquidityDepth) * 0.15 +
    state.regulatoryPressure * 0.15 +
    (100 - state.oracleIntegrity) * 0.1 +
    (100 - state.confidence) * 0.15;

  return Math.round(heat);
}

function scenarioHeatCopy(heat) {
  if (heat < 35) {
    return {
      label: "Low",
      narrative: "Calm conditions. Arbitrage and reserve confidence should keep most pegs tight.",
    };
  }
  if (heat < 60) {
    return {
      label: "Moderate",
      narrative: "Balanced conditions. Most reserve-backed models stay stable, weaker structures wobble.",
    };
  }
  if (heat < 80) {
    return {
      label: "High",
      narrative: "Stress is rising. Thin liquidity and trust-sensitive coins start trading below peg.",
    };
  }
  return {
    label: "Critical",
    narrative: "Reflexive regime. Confidence-sensitive and algorithmic models risk a fast depeg cascade.",
  };
}

function scoreStablecoin(coin) {
  let risk = coin.baseRisk;

  for (const [key, sensitivity] of Object.entries(coin.factors)) {
    const value = state[key];
    const normalized = key === "reserveQuality" || key === "liquidityDepth" || key === "oracleIntegrity" || key === "confidence"
      ? 50 - value
      : value - 50;
    risk += normalized * sensitivity;
  }

  if (coin.type === "reflexive / unbacked" && state.confidence < 35) {
    risk += 10;
  }

  if (coin.type === "crypto-backed" && state.oracleIntegrity < 45) {
    risk += 6;
  }

  if (coin.type === "fiat-backed" && state.regulatoryPressure > 70) {
    risk += 7;
  }

  return Math.round(clamp(risk, 5, 95));
}

function renderControls() {
  sliderGrid.innerHTML = scenarioControls
    .map(
      (control) => `
        <label class="slider-card" for="${control.id}">
          <div class="slider-header">
            <strong>${control.label}</strong>
            <span class="slider-value" id="${control.id}Value">${state[control.id]}</span>
          </div>
          <p>${control.description}</p>
          <input
            id="${control.id}"
            type="range"
            min="${control.min}"
            max="${control.max}"
            value="${state[control.id]}"
          />
        </label>
      `
    )
    .join("");

  scenarioControls.forEach((control) => {
    const input = document.getElementById(control.id);
    input.addEventListener("input", (event) => {
      state[control.id] = Number(event.target.value);
      document.getElementById(`${control.id}Value`).textContent = state[control.id];
      render();
    });
  });
}

function render() {
  const scored = stablecoins
    .map((coin) => ({ ...coin, risk: scoreStablecoin(coin) }))
    .sort((a, b) => a.risk - b.risk);

  coinGrid.innerHTML = scored
    .map((coin) => {
      const tone = riskTone(coin.risk);
      return `
        <article class="coin-card">
          <div class="risk-row">
            <div>
              <h3>${coin.name}</h3>
              <div class="coin-type">${coin.type}</div>
            </div>
            <div class="score-label">${tone.label}</div>
          </div>
          <p class="coin-summary">${coin.summary}</p>
          <div class="risk-row">
            <strong>Depeg Risk</strong>
            <strong>${coin.risk}/100</strong>
          </div>
          <div class="risk-bar">
            <div class="risk-fill" style="width: ${coin.risk}%; background: ${tone.color};"></div>
          </div>
          <div class="score-row">
            <span>Primary weak spot</span>
            <span>${highlightWeakness(coin)}</span>
          </div>
        </article>
      `;
    })
    .join("");

  const safest = scored[0];
  const riskiest = scored[scored.length - 1];
  const heat = weightedScenarioHeat();
  const heatCopy = scenarioHeatCopy(heat);
  const riskColor = riskTone(Math.max(heat, 10)).color;

  mostExposed.textContent = `${riskiest.name} looks most exposed because its structure is highly sensitive to ${highlightWeakness(
    riskiest
  ).toLowerCase()} under the current scenario.`;

  mostDefensible.textContent = `${safest.name} is holding up best because its design absorbs this mix of stress without a sharp reflexive confidence break.`;

  contagionPath.textContent = buildContagionPath(scored);
  scenarioHeat.textContent = heatCopy.label;
  scenarioNarrative.textContent = heatCopy.narrative;
  scenarioHeatBar.style.width = `${heat}%`;
  scenarioHeatBar.style.background = riskColor;
}

function highlightWeakness(coin) {
  const labels = {
    redemptionShock: "redemption runs",
    reserveQuality: "reserve credibility",
    liquidityDepth: "thin market depth",
    regulatoryPressure: "regulatory pressure",
    oracleIntegrity: "oracle fragility",
    confidence: "confidence shocks",
  };

  const entries = Object.entries(coin.factors).map(([key, factor]) => {
    const scenarioPressure =
      key === "reserveQuality" || key === "liquidityDepth" || key === "oracleIntegrity" || key === "confidence"
        ? 100 - state[key]
        : state[key];

    return [key, factor * scenarioPressure];
  });

  entries.sort((a, b) => b[1] - a[1]);
  return labels[entries[0][0]];
}

function buildContagionPath(scored) {
  const vulnerable = scored.filter((coin) => coin.risk >= 55);
  if (!vulnerable.length) {
    return "Contagion is limited. Arbitrage desks likely absorb stress before it spreads across collateral and trading pairs.";
  }

  const names = vulnerable.map((coin) => coin.name).join(", ");
  return `${names} are the most likely first-order breaks. If they slip off peg, collateral haircuts and exchange liquidity fragmentation can spread stress into the rest of the stablecoin stack.`;
}

resetButton.addEventListener("click", () => {
  scenarioControls.forEach((control) => {
    state[control.id] = control.value;
  });
  renderControls();
  render();
});

renderControls();
render();
