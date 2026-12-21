# Straight Lines

An interactive explainer on why some borders are dead straight. A world map highlights 20 notable straight, geometric or contrast borders; click one to zoom in and read its card (year, instrument, who drew it, a short neutral explanation, a myth-vs-fact line, English Wikipedia sources). It also computes a "straightness" statistic for every country in the map data, shows a top-20 chart, and has a six-question myth-or-fact quiz. English (default) and Turkish.

No build step. Static files only.

## Run locally

```
python -m http.server 8799
```

Then open http://localhost:8799/. The page loads d3 7.9.0, topojson-client 3.1.0 and world-atlas 2.0.2 (`countries-50m.json`) from jsDelivr at pinned versions (the two scripts use SRI hashes).

## Files

- `index.html`, `style.css`, `app.js`: the site (bilingual UI strings live in `app.js`)
- `data/borders.json`: the 20 borders and 6 quiz questions, with EN and TR text
- Coordinates in `borders.json` are for drawing only. Entries marked `mesh` use the shared border of two countries taken directly from the 50m map data.

## Straightness method

For each pair of neighbouring countries the shared border is cut into runs. A run keeps growing while every vertex stays within 2.5 km of the constant-bearing (rhumb) line joining its ends; parallels and meridians satisfy this exactly. Runs of at least 100 km count as straight. A country's score is straight length divided by its total land border length; only countries with at least 300 km of land border are ranked. Coastlines are ignored.

Caveats:

- The 50m data is simplified. Wiggles disappear and a few vertices can span hundreds of kilometres, so rivers and ridges look straighter than they are. Numbers are indicative, not survey results.
- Constant bearing is not a great circle, so some lines that are straight on a globe may be split, and vice versa.
- The thresholds (2.5 km, 100 km, 300 km) are choices; results shift if they change.
- Disputed and de facto borders follow Natural Earth's choices (for example Somaliland is a separate entry).
- A straight border does not by itself prove colonial origin.

## Fact-checking and "least certain" list

Facts were checked against the English Wikipedia articles linked on each card (fetched 2026-12-21; all 34 external URLs returned HTTP 200). Items I could not fully verify were either dropped or worded cautiously. The least certain, in order:

1. **Kilimanjaro "gift from Queen Victoria" myth.** The brief said Wikipedia calls it false. I could not find that statement in the Wikipedia articles I fetched (Mount Kilimanjaro, German East Africa, Kenya, Kenya–Tanzania relations; no dedicated border article exists). The card therefore says "no documented evidence supports this", based on the absence of any mention plus secondary sources (tourism and geopark sites) that call it a myth. The 1886/1890 agreements and the survey details come from the German East Africa and Heligoland–Zanzibar articles. Treat the myth label as well-supported but not Wikipedia-confirmed.
2. **Winston's Hiccup.** Verified on Wikipedia's Jordan–Saudi Arabia border article (a redirect target): the Churchill story is called apocryphal, Churchill was not involved in the 1925 Hadda Agreement. The exact map focus point of the kink is approximate. The "misquoted 1936 speech" origin is attributed there to one historian and is worded as "may derive".
3. **Tordesillas longitude.** Wikipedia gives no single longitude (reckonings from about 42°W to 50°W). The line drawn at 46.55°W is illustrative, and the card says so.
4. **Mexico–USA and Colorado/Four Corners lines** are drawn from remembered vertex coordinates, not from survey data, and are approximate. The rectangle is drawn linearly in lon/lat. The 1,800 ft Four Corners error and the 1925 Supreme Court resolution come from Wikipedia, which does not use the word "myth" for it, so it is labelled "Nuance".
5. **Australia 129°E.** Wikipedia only supports "nominally 129°E, set by a 1922 agreement, with the real border deviating". I did not use the claim (common elsewhere) that the line dates from an 1825 NSW proclamation, as I could not verify it.
6. **US–Canada.** Used the 1818 convention (49th parallel from Minnesota to the Rockies) and the 1846 Oregon Treaty. I dropped survey-error and Northwest Angle details because the fetched text did not confirm them. The east end of the drawn line (95.15°W) is approximate.
7. **Egypt–Sudan.** The Bir Tawil "unclaimed" status holds under the de facto 1899 line, as stated on the card; only the 22nd parallel is drawn, not the 1902 line.
8. **Türkiye–Syria.** The card says the Ankara Agreement is 20 October 1921 and the railway section runs from Al-Rai to Nusaybin/Qamishli per Wikipedia. The Franklin-Bouillon name for the agreement was not confirmed in my fetch and was dropped.
9. **Sykes–Picot.** The Acre–Kirkuk line is Sykes's own description of a desired limit; the Wikipedia article does not map it onto a single agreed line, so it is drawn dashed and labelled as an illustration, not a border. Mapping of Syria–Iraq and Jordan–Iraq lines to the mandate agreements follows the Wikipedia border articles.
10. **Turkish text** was written by the author (an AI) and has not been reviewed by a native editor.

Dropped for lack of verification: the 1825 NSW origin of 129°E, any statement of exact US–Canada survey error, and the Saudi–Yemen 1934 "renewable every 20 years" detail was kept only on the source page, not on the card.

## Licence

Code: MIT (see `LICENSE`). Border text is original wording based on the cited Wikipedia articles (CC BY-SA 4.0 sources). Map data: Natural Earth (public domain) via world-atlas (ISC).

Made with Claude.
