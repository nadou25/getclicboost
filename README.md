# Clicboost — getclicboost.com

Static site hosted on GitHub Pages (`CNAME` = getclicboost.com). No build step in this repository.

The home page is the French sales page of **Marge Traiteur**, a costing tool for small caterers.

## Structure

```
index.html         Home page: Marge Traiteur sales page and free simulator
marge-traiteur/    Same sales page, delivery page, installable app and the encrypted software
404.html           Not-found page
demos/<slug>/      Eight demo websites of fictional businesses (noindex)
previews/<slug>/   Design previews made for prospects (noindex)
```

## Things to keep true

- `index.html` and `marge-traiteur/` are written by the product's deposit tool, which rebuilds,
  copies and checks them. Never edit or copy these files by hand.
- The software is published encrypted only. The delivery key and the unencrypted software must
  never enter this public repository (see `.gitignore`).
