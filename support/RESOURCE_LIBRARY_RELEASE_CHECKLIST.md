# Resource library release check

Run the deterministic checks before reviewing a catalog change:

```sh
python3 support/scripts/build_homepage_catalog.py --check
python3 support/scripts/validate_repository.py
```

- Confirm each catalog entry has a useful task and subject, a practical description, an existing thumbnail and guide, and the correct format and collection.
- Review related resources for a specific professional connection. Confirm every target is published, each link opens the intended catalog card, and no card shows an irrelevant suggestion.
- Check training series descriptions, episode order, and foundational or specialized labels. Keep unpublished episodes out of the catalog.
- At desktop and phone widths, compare every changed card with its peers. Check image crop, text wrapping, action hierarchy, keyboard focus, search, filters, empty results, and screen-reader labels.
- For changed browser apps or training downloads, open the packaged files offline and verify representative functions and sample data. Review applicable regulatory reference documentation for currency and accuracy.
- Apply the browser-app publication gate in `AGENTS.md`: identify approved image sources and hashes, compare graphics with the current app, and list the exact label and target of every card action in the approval candidate.
