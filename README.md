# MASAR · مسار

An interactive route planner over an 80-node graph of Egypt, built to show the algorithms working rather than to hide them behind a map.

## What it does

Pick a start and a destination from 80 nodes spanning all 27 governorates, then watch the route being computed. Four algorithms run on the same weighted graph:

- **Dijkstra** over a binary min-heap, with a traffic multiplier that rescales edge weights so you can see the route change when the Delta clogs up.
- **A\*** with a straight-line heuristic, for comparison against Dijkstra on the same query.
- **Prim's MST**, to see the backbone of the network rather than a single path.
- **A DP stop scheduler**: given a corridor between two cities, choose up to K stops, spaced at least a given distance apart, maximising the total population served. It is a longest-path-with-constraints DP over the candidate stops, and it runs the chosen legs through Dijkstra afterwards.

The UI is bilingual (English/Arabic, RTL-aware) and shows the graph two ways: a schematic SVG view, and a real map view with Leaflet and Google Maps.

## Stack

React 18, Vite, Leaflet, plain JavaScript for the graph and algorithms (`src/algorithms.js`, `graph-data.js`), CSS for the dashboard.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Implementation note

The graph in `graph-data.js` stores node positions in a stylised 1000x1200 SVG space, not real coordinates, because a schematic is easier to read than a faithful map at this scale. The map view recovers real latitude and longitude by fitting a least-squares projection over a handful of anchor cities, so one dataset feeds both views instead of two that drift apart. That single source of truth is the part worth reading: it is why the schematic and the map always show the same graph.
