# StableScope

StableScope is a lightweight stablecoin stress simulator. It compares several stablecoin design patterns under changing market conditions and estimates relative depeg risk.

## Concept

The app is intentionally qualitative rather than a live-data product. It helps answer questions like:

- What happens when redemption pressure spikes?
- Which stablecoin structures are most exposed to confidence shocks?
- How do reserve quality and liquidity depth change relative resilience?

## Run

From the project directory:

```bash
npm start
```

Then open `http://localhost:4173`.

## Files

- `index.html`: App shell
- `styles.css`: Visual design
- `app.js`: Scenario engine and rendering
- `server.js`: Tiny local static server
