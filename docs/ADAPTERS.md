# Provider adapter contract

The browser reads normalized metrics, not source-specific API fields. The active `src/providers/asa.mjs` implements fixed-origin URL construction, retrieval/HTTP validation and explicit field normalization. Adding a network provider requires its own terms, coverage, request-budget and raw-retention review before activation.

For permitted exports or an additional adapter, `importNormalized(db, feed)` accepts:

```json
{
  "schemaVersion": 1,
  "retrievedAt": "2026-12-12T12:00:00Z",
  "source": {
    "id": "provider-id",
    "name": "Provider name",
    "url": "https://provider.example/data",
    "license": "Actual verified license or agreement",
    "licenseUrl": "https://provider.example/license",
    "permissionConfirmed": true
  },
  "mappings": [
    {"entityType": "player", "externalId": "external-player-id", "canonicalId": "existing-canonical-id"}
  ],
  "appearances": [
    {
      "appearanceId": "existing-canonical-appearance-id",
      "stats": {
        "tackles_won": {"value": 3, "state": "published"},
        "duels": {"value": null, "state": "unavailable"}
      },
      "providerRatings": [{"name": "Provider match rating", "value": 7.2, "scale": 10}]
    }
  ]
}
```

The JSON above is a **format illustration, not real RSL data**. Never import it into the production database. Test fixtures use `fixtures.invalid` and isolated databases.

Run `node scripts/import-normalized.mjs /path/to/real-permitted-export.json [database-path]`. This importer checks source identity/license metadata, numeric values, metric keys, evidence states, documented calculated inputs, rating scale and existing canonical appearance IDs. A flag is a record of the adapter author's review, not an independent legal entitlement check. Raw normalized input and import history are retained. Conflicts remain separate; ASA is the documented default. Provider rating values use a dedicated table and never enter the custom-rating formula.

The normalized-stat feed enriches **existing identities/appearances**. A replacement network provider must also implement discovery of teams, players, seasons, matches and appearances using the same schema, and supply explicit provider-ID aliases. Do not claim this enrichment importer alone discovers missing lineups or transfers. Never merge players just because names match or silently reassign an existing alias. Test same-name collisions, transferred players, stage mapping, corrected source values and absent fields before enabling another adapter.
