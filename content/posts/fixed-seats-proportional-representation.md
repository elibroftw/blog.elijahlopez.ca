---
title: "Fixed Seats Proportional Representation (FSP-R) - 2025 Election"
aliases:
  - /posts/fixed-seats-proportional-representation/
  - /posts/representative-proportional-voting/
date: 2026-11-30T23:16:32-04:00
publishDate: 2023-04-12T17:14:32-04:00
# date: 2021-11-19T11:58:17-04:00   # idea first conceptualized
# date: 2025-02-22                             # addition of 5% threshold for winning additional seats
tags:
  - canada
  - politics
summary: "Proposing Fixed Seats Proportional Representation (FSP-R) as a novel electoral reform for Canada, combining PR, FPTP, and ranked ballots to ensure every vote contributes to a proportional government body, with analysis of the 2021 and 2025 election data."
---

I know the 2025 election was over a year ago, however I was cleaning up my backlog of random little coding snippets todo and one was related to updating the FSP algorithm to distribute seats within the province versus nationally plus implementing a 5% threshold. A 5% threshold was picked arbitrarily, however based on the House of Commons requiring 12 seats for official party status (3.5% vote share), one could make an argument to reduce the threshold.

I've invented a  novel solution for electoral reform in Canada called Fixed Seats Proportional Representation (FSP / FSP-R, previously called representative proportional voting) - similar to the open-list proportional representation system used by Finland where the motivating factor is that it's practical to implement.

It is also more effective at ensuring that every vote contributes meaningfully to the composition of the governing body while promoting the values of _fairness_. Below are the summaries of the 2025 and 2021 Canadian general elections under the presently used [First Past the Post (FPTP)](https://www.elections.ca/res/canelecsys_e.pdf#page=9) electoral system compared to FSP. The 2021 results use the original federal-level seat distribution; the 2025 results use the updated per-province distribution with a 5% provincial threshold. The values of fairness is more so related at the community level than the national level. As in if a small proportion of the population in every community thinks a certain way, that does not necessitate it should be taken seriously and given weight at national representation which makes rules that would affect 95% of the population in every community! This is more true and enforceable given that the Charter of Rights and Freedoms already exists so the vocal minority can't argue they could be discriminated against by being left out. If they were serious, they would concentrate in a single community (riding) to gain representation (of what would be a single seat - so still meaningless).

**2025 general election (343 seats):**

|Party|FPTP Seats|FPTP Seats %|FSP Seats|FSP Seats %|Vote %|
|:-|:-|:-|:-|:-|:-|
|Green Party|1|0.29%|1|0.29%|1.22%|
|NDP-New Democratic Party|7|2.04%|13 +|3.79%|6.29%|
|Bloc Québécois|22|6.41%|23 +|6.71%|6.29%|
|Conservative|144|41.98%|146 +|42.57%|41.31%|
|Liberal|169|49.27%|160 -|46.65%|43.76%|

**2021 general election (338 seats):**

|Party|FPTP Seats|FPTP Seats %|FSP Seats|FSP Seats %|Vote %|
|:-|:-|:-|:-|:-|:-|
|People's Party - PPC|0|0%|17 +|5.03%|4.94%|
|Green Party|2|0.59%|8 +|2.37%|2.33%|
|NDP-New Democratic Party|25|7.40%|61+|18.05%|17.82%|
|Bloc Québécois|32|9.47%|26 -|7.69%|7.64%|
|Conservative|119|35.21%|115 **-**|34.02%|33.74%|
|Liberal|160|47.34%|111 -|32.84%|32.62%|

I've included these tables at the top to highlight how ineffective the current electoral system is at giving voters a voice. In 2025 the Liberal seat share moves closer to its vote share, but the 5% provincial threshold leaves the NDP and Greens under-represented. However, vote effectiveness is concerned about how many voters could've stayed at home for the same result.

From a numerical point of view, by analyzing each district, FPTP resulted in **52.15% of all votes (8,883,902) in 2021, and 45.92% (9,019,370) in 2025, NOT GOING TOWARDS AN ELECTED MP SITTING IN THE HOUSE OF COMMONS!**.

Under FSP, 99% of votes would go towards an elected candidate in 2021, and 95.76% would in 2025. In 2025 the gap is larger because parties below the 5% provincial threshold can no longer win ridings they did not come first in, and it also accepts FPTP results from single-seat territories. In a real world implementation, territories would need to be given ranked ballots for proper fairness.

{{< toc >}}

## Introduction

The 2021 Canadian general elections had just passed and I was curious as to how proportional the election results were. I noticed that the Liberals were over-represented. I then began a thought experiment on what an ideal democratic electoral process would look like for Canadian parliamentary elections. When the Liberal party led by Justin Trudeau came into power in 2015, one of their promises was electoral reform of the First Past the Post system currently in use. However, as the last elections have shown us, the Liberal party is substantially benefitting from First Past the Post and it is not strategic for them to follow through on their first campaign promise.

### Party List Proportional Representation

A lot of Canadians demand electoral reform without suggestions as to how, while others criticize common proportional voting system (e.g. party-list) for lacking "local representation." There are also others asserting or even bringing up ranked ballots as the holy grail for democracy, but I digress.

### Ranked Ballots

Ranked ballots work great when it's just for one localized governance, such as mayor or a university student association. If it were applied to federal elections we would still not have proportional representation. Rather, we would see an amalgamation of parties most closely aligned (vote A if not vote B). Ranked voting is strategic voting and minority voters would still be **unrepresented**.

## FSPR Overview

FSPR is similar to the open-list PR system used in Finland with two caveats being that independent candidates still have a chance and that the huntington-hill method is used to appropriate seats rather than the D'Hondt method. This new system is applicable to provincial/territorial & federal elections.

Voters will vote for their preferred candidate and if they prefer an independent candidate, they can further rank these independent candidates and rank a party-affiliated candidate last, A run-off is held for votes going towards independent candidates are collapsed until the last independent candidate remains. An independent candidates can be elected if they win the First Past the Post manner. Otherwise, they are eliminated and the rankings go to party-affiliated candidates that were ranked last. The votes going towards each of the remaining party candidates are considered as party votes and are pooled for the region. The remaining seats are distributed proportionally based on which districts had the highest percentage support for each party (note that highest percentage support does not necessarily mean the popular vote in that district).

An example to illustrate my point. Say that there is party A that would win the popular vote in every district, and party B which got the rest of the votes for each district. The seats party B and A are entitled to is determined in a round robin fashion of selecting the district that had the greatest percentage support for said party. The order is least seats to most seats to ensure that the smaller parties get districts they had high support in. Otherwise we might get a less than optimal distribution.

In the case of a province or territory that only has one seat, a ranked ballot with runoff would suffice.

~~One possible criticism is that there will be ridings where the candidate that is elected didn't get second or third either. This is a valid tradeoff since the current situation is that your vote would be meaningless if the representative of the other party got even one more vote than the party-affiliated representative you voted for. With my proposed FSP, all votes will matter even in hindsight. So the upsides are that: independent representatives are favoured, one of the running candidates will win the riding, every vote counts towards the governing body rather than only for a singular riding, and the democratically elected body is proportional to how voters voted.~~

To incentivize and protect independent candidates, we give independents priority when picking representatives for each riding. If they were to be included in the [Huntington-Hill](https://en.wikipedia.org/wiki/Huntington-Hill_method) method for proportional seat distribution, it would be possible for no seat to be allocated to them since party's would have a greater proportion of votes. This is why I kept the same voting procedures / logistics.

~~I'll probably hear people complaining about a non-FPTP candidate winning. No candidate should be entitled to represent a riding without 50% of support and a ranked ballot is not guaranteed to reflect the federal wide policies voters want. Therefore, FSP is a valid Canadian-centred compromise. I will now dive into the technicalities as well as the practical results if FSP was the system used in the last election.~~

## FSP Algorithm

It is simply amazing that computer science can even be applied to politics. I've outlined the algorithm for FSP below. The 2021 results use the original federal-level distribution, while the 2025 results below use the updated per-province distribution and 5% provincial threshold (see the Improvement Implementation Notes). It incorporates many concepts such as FPTP, Huntington-Hill (fun fact is that it is used for the electoral college points in the U.S.A.), Hare Quota, and even ranked ballots (for niche situations).

1. Just like how it is presently, each person will vote for a candidate in their riding with some exception.
    - Voters voting for an independent candidate are allowed to rank their preferences for independent candidates with their final choice optionally being a party-affiliated candidate. This ensures that their vote won't be lost if no independent candidate won.
    - Provinces & territories that only have one seat in the house of commons should be using ranked ballots. In this manner, voters of each province & territory get to choose best how their seats will be distributed
2. Once all the votes are counted per riding, determine independent candidates that won via the current FPTP method. Eliminate and use the ranking system to determine who the most popular independent candidate is. If they got a higher vote than the party candidates, then they win the riding according to FPTP. Otherwise, eliminate this independent candidate to get the number of votes for each party. Note that party candidates are not elected on a FPTP basis, which is why the party vote count is what is important.
3. Remove the ridings that were won by independent candidates from all available ridings.
4. Use the [Huntington-Hill method](https://en.wikipedia.org/wiki/Huntington-Hill_method) to determine number of seats to allocate to each party (independents are not considered a party).
    - We will use the  [Hare quota](https://en.wikipedia.org/wiki/Hare_quota) to determine whether a party deserves a single seat; The total votes (minus independent votes) divided by the total seats available (after removing independent won seats).
    - Initially allocate one seat to each party that meets this quota and discard all parties and independents that did not meet this quota.
    - Allocate seats to whichever party has the highest seat priority until total seats have been allocated.
    - The seat priority is calculated using <img class=equation-tall src="https://latex.codecogs.com/svg.image?A_n^2=\frac{V^2}{n(n+1)}"> where V is the the number of votes that party received, and n is the number of seats that party has been allocated so far.
5. Assign seats based on highest proportion of votes per riding.
    - Sort parties in **ascending** order based on number of seats allocated and prefer parties with higher votes to break ties
    - Iterate over the parties in the previous order until all parties have had their seats assigned to a riding.
        - For each party that has unassigned seats, assign a seat to an unelected riding with the highest percentage voting for that party.
6. Use a list or graph of all ridings with their assigned representative to keep track of seat assignment / election results.

## 44th 2021 General Elections FPTP Versus FSP

I wrote the first draft of this article in Nov-2021, however I wanted to show how the 2021 election would be different if FSP was used rather than FPTP before I shared FSP to everyone.

Methodology: I wrote Python code that downloaded 2021 election polling data, transformed that data to be useful, implemented the FSP algorithm, supplied data to the algorithm, and lastly summarized the results for consumption.

### Vote Distribution

Vote distribution for all parties (that got at least one vote) in the 2021 Canadian Election

- There were 338 districts in this election.
- Total number of votes counted was 17,034,224
- Total votes that went to a party is 17,008,619

| Party                                     | Votes        | Vote % |
| ------------------------------------- | ------------- | -----------
| Conservative                        | 5,747,410 | 33.74%
| Liberal                                  | 5,556,629 | 32.62%
| NDP-New Democratic Party | 3,036,329 | 17.82%
| Bloc Québécois                     | 1,301,615 | 7.64%
| People's Party - PPC            | 840,993 | 4.94%
| Green Party                          | 396,988 | 2.33%
| Free Party Canada               | 47,252 | 0.28%
| Maverick Party                      | 35,178 | 0.21%
| _Independents_                         | 25,605 | 0.15%

<details><summary>Parties that got less than 10,000 votes</summary>

| Party                                     | Votes        | Vote % |
| ------------------------------------- | ------------- | -----------
| Christian Heritage Party      | 8,985 | 0.05%
| No Affiliation                        | 6,876 | 0.04%
| Parti Rhinocéros Party       | 6,085 | 0.04%
| Libertarian                         | 4,765 | 0.03%
| Communist                        | 4,700 | 0.03%
| Marxist-Leninist                  | 4,532 | 0.03%
| Pour l'Indépendance du Québec | 2,934 | 0.02%
| Animal Protection Party | 2,546 | 0.01%
| Marijuana Party | 2,031 | 0.01%
| VCP | 1,246 | 0.01%
| Centrist | 648 | 0.00%
| National Citizens Alliance | 476 | 0.00%
| Parti Patriote | 244 | 0.00%
| CFF - Canada's Fourth Front | 105 | 0.00%
| Nationalist | 52 | 0.00%
</details>

### FPTP Results

| Party                                     | Seats | Seats % |
| ------------------------------------- | -------- | ----------- |
| People's Party - PPC            | 0        |  0%      |
| Green Party                          | 2        |  0.59% |
| NDP-New Democratic Party | 25      |  7.40% |
| Bloc Québécois                    | 32       |  9.47% |
| Conservative                         | 119    | 35.21% |
| Liberal                                   | 160    | 47.34% |

My code also aggregated votes that were not cast to the winning candidate, I calculated that 8,883,902 votes or 52.15% of all votes  **DID NOT GO TOWARDS ELECTING A CANDIDATE!**. In other words those votes did not matter in hindsight on top of citizens not going to the polls.

### FSP Results

The Hare quota is 50,322. There were 87 seat changes from the FPTP results.

| Party                                     | Seats | Seats % |
| ------------------------------------- | -------- |----------- |
| Green Party                          | 8       |  2.37% |
| People's Party - PPC            | 17     |  5.03% |
| Bloc Québécois                    | 26      |  7.69%  |
| NDP-New Democratic Party | 61     | 18.05% |
| Liberal                                   | 111   | 32.84% |
| Conservative                         | 115   | 34.02% |

It's clear that under FSP, we can get a 99% representative government body where the 1% that went unrepresented voted for parties that got less than ~50,000 votes (Hare Quota).
For the list of ridings that would have a different representative, you can download [a CSV of the compiled results](https://github.com/elibroftw/representative-proportional-voting/releases/download/2021/districts.csv).

Some notable points are that all elected parties would have more seats than the proportional vote because 1% of votes went to very unpopular parties. The liberals lose 49 seats, NDP doubles their seat count, and the PPC ends up getting more than double the seats than what Green would get. This sort of system would force all parties to reach out to every voter even in districts that are considered wins.

Since this is a post-election analysis, numbers for some parties will be under-represented even though they won more seats. For example, it is common for voters to vote Liberals just so that the Conservatives don't win and it's possible some people voted Conservative instead of PPC so that the Liberals don't win. Therefore, under FSP, we could reasonably expect bigger parties to lose even more seats to smaller parties. This logic does extend to parties on the same side of the spectrum such as the Green party. As seen in the CSV provided, we could see Green party getting seats that would have been NDP under FPTP.

FSP would do away with strategic voting to the point where it would be ignorant to vote for a party other than the one you genuinely support. A greater proportional system
would also promote bootstrapping of parties as support only needs to be nation wide to win a seat rather than concentrated in one riding.

Under the FSP system, 99% of voters ended up represented. The votes of the 1%, although divided, do matter in aggregate. For example, the Free Party had just under the threshold to get a seat. Every vote really does matter under FSP compared to FPTP, where voting might have seemed like a waste of time in hindsight. Only under an FSP system would I ever support a policy that forced citizens to check into a polling station to vote or explicitly abstain from voting. There would be almost no subjective reasons to avoid voting under FSP as it would be in direct opposition to your interests.

### Reproducing The Results

Reproduction is very important. My Python code, the CSV file listing both FPTP and FSP results, and a JSON for further analysis can be found on [GitHub](https://github.com/elibroftw/representative-proportional-voting).

## 45th 2025 General Elections FPTP Versus FSP

The 2025 election is the first election analyzed with the updated algorithm: seats are distributed within each province and territory rather than nationally, and a party must meet a 5% provincial vote share threshold before it can win ridings it did not come first in (implementation notes 1 and 2). For that reason, the 2025 FSP column is not directly comparable to the 2021 FSP column above, which keeps the original federal-level distribution. The proposed ranked ballots for single-seat territories (note 3) are not yet implemented in these results.

Methodology: I reran the same Python code against the 2025 Elections Canada poll-by-poll data. Run `python rpv.py 45` to reproduce the results.

### 2025 Vote Distribution

Vote distribution for all parties (that got at least one vote) in the 2025 Canadian Election

- There were 343 districts in this election (+5).
- Total number of votes counted was 19,641,663.
- Total votes that went to a party is 19,602,165.
- Votes for independent and "No Affiliation" candidates (39,498) are counted as independents. In 2025 several "No Affiliation" candidates ran in the same riding; they are not treated as a single party.

| Party                                     | Votes        | Vote % |
| ------------------------------------- | ------------- | -----------
| Liberal                                   | 8,595,488 | 43.76%
| Conservative                         | 8,113,484 | 41.31%
| Bloc Québécois                     | 1,236,349 | 6.29%
| NDP-New Democratic Party | 1,234,673 | 6.29%
| Green Party                          | 238,892 | 1.22%
| People's Party - PPC            | 136,977 | 0.70%
| _Unaffiliated / Independents_                         | 39,498 | 0.20%
| Christian Heritage Party      | 10,065 | 0.05%

To save yourself a Google search, the Christian Heritage Party is "the only Pro-Life party in Canada."

<details><summary>Parties that got less than 10,000 votes</summary>

| Party                                     | Votes        | Vote % |
| ------------------------------------- | ------------- | -----------
| Parti Rhinocéros Party       | 7,063 | 0.04%
| United Party of Canada (UP) | 6,061 | 0.03%
| Libertarian                         | 5,561 | 0.03%
| Marxist-Leninist                  | 4,996 | 0.03%
| Communist                        | 4,685 | 0.02%
| Centrist | 3,314 | 0.02%
| Canadian Future Party | 3,123 | 0.02%
| Animal Protection Party | 1,301 | 0.01%
| Marijuana Party | 133 | 0.00%
</details>

### 2025 FPTP Results

| Party                                     | Seats | Seats % |
| ------------------------------------- | -------- | ----------- |
| People's Party - PPC            | 0        |  0%      |
| Green Party                          | 1        |  0.29% |
| NDP-New Democratic Party | 7        |  2.04% |
| Bloc Québécois                    | 22       |  6.41% |
| Conservative                         | 144    | 41.98% |
| Liberal                                   | 169    | 49.27% |

My code also aggregated votes that were not cast to the winning candidate: 9,019,370 votes or 45.92% of all votes **DID NOT GO TOWARDS ELECTING A CANDIDATE!**. In other words those votes did not matter in hindsight on top of citizens not going to the polls.

### 2025 FSP Results

Because the seats are distributed per province and territory, there is no single national Hare quota. The provincial quotas range from 7,657 in Nunavut to 62,134 in Ontario. There were 48 ridings where the FSP winner differs from the FPTP winner.

| Party                                     | Seats | Seats % |
| ------------------------------------- | -------- |----------- |
| Green Party                          | 1        |  0.29% |
| NDP-New Democratic Party | 13      |  3.79% |
| Bloc Québécois                    | 23      |  6.71% |
| Conservative                         | 146    | 42.57% |
| Liberal                                   | 160    | 46.65% |

Per-province/territory distribution:

| Province/Territory | Seats | FSP result |
| ------------------------------------- | -------- | -----------
| Alberta | 37 | Conservative 24, Liberal 11, NDP 2
| British Columbia | 43 | Conservative 18, Liberal 18, NDP 6, Green 1
| Manitoba | 14 | Liberal 6, Conservative 6, NDP 2
| New Brunswick | 10 | Liberal 6, Conservative 4
| Newfoundland and Labrador | 7 | Liberal 4, Conservative 3
| Northwest Territories | 1 | Liberal 1
| Nova Scotia | 11 | Liberal 7, Conservative 4
| Nunavut | 1 | NDP 1
| Ontario | 122 | Liberal 65, Conservative 57
| Prince Edward Island | 4 | Conservative 2, Liberal 2
| Quebec | 78 | Liberal 35, Bloc Québécois 23, Conservative 19, NDP 1
| Saskatchewan | 14 | Conservative 9, Liberal 4, NDP 1
| Yukon | 1 | Liberal 1

### Reproducing The 2025 Results

Run `python rpv.py` (2025 is the default) or `python rpv.py 45`. The compiled results are written to `districts.csv` and `districts.json`, and the code is on [GitHub](https://github.com/elibroftw/representative-proportional-voting).

## Conclusion

In conclusion, every voter's voice matters under FSP. If I was/am ever an MP or MPP, I would propose to use this method for all provincial/territorial and federal elections. I strongly believe that under FSP, Canada will be setting the standard for a democracy where each citizen's voice is valued due to aggregation rather than the current system where a vote only goes as far as the district.

## Extensions

One criticism that I can see for my own method is that independent candidates are given a relatively unfair advantage to win their riding. However, an independent candidate will most likely lack the financial + labour + social resources
that party-affiliated candidates will have. Our country is considered a democracy even with the FPTP electoral system, so allowing independent candidates to make use of it in a reformed electoral system is really not a good argument especially when results are more democratic anyways. The majority of Canadians have not experienced something better than First Past the Post in the _first_ place.

The CSV file provided can be used to draw a colored map of each riding as well as to summarize which parties traded seats. For example, Conservatives went down 4 seats in total, but if you look at the CSV, half the seats lost were to the PPC and the other half to the NDP. They gained most of these seats back from the Liberals and some from the Bloc Québécois. Zero seats were lost to the Liberals. Another example is that the NDP lost two seats to the Green party and one seat to the PPC. That one seat is the only seat the PPC gained from a party other than the Conservatives.

My hypothesis is that this type of system would force the mainstream parties to invite smaller parties to debates. Otherwise the smaller party voters would simply not watch the debates and vote for the smaller party anyways.
We know that the PPC got votes even with the backdrop of strategic voting, but only under FPTP does 5% round down to 0%. In a proportional system, all parties had more seats proportional than voters' choices.

There is also a system countries like Norway use, however the main point is to make electoral reform easy, simple, and effective with minimal tradeoffs.

## Electoral Misconduct

Like with every law and system, there will be people trying to bend it. One such situation I could forsee far into the future are candidates running as an independents but supported by a party through advertisements/funding. Elections Canada would be tasked at ensuring such ~~_faltugiri_~~ horsing around would  be met with major fines.

## Other Notes

There was a good argument on whether or not proportional voting or democracy is even a good idea if the possibility of extreme actions can affect the majority of people. A good example that was brought up is that public transit doesn't run all hours on Sabbath in Israel, but the minister of transportation is driven around in a car just fine.

Based on some failures of proportional voting, parties that get less than 5% of the vote, should not get freebie seats, as in they should only be distributed seats where they properly won.
This ensures that any party with a minority of support nation-wide, is limited to representation where those views are the most popular. This is done to avoid scenarios where a _fringe_ party has leverage over the plurality led government which first past the post does effectively.

### Improvement Implementation Notes

- [x] Seats should be distributed within a province not within the country (implemented for the 2025 results above)
- [x] Parties must meet a 5% **provincial** vote share threshold before they get to win seats they didn't come first place in.
- [ ] Provinces & territories that only have one seat in the house of commons should be using ranked ballots. In this manner, voters of each province & territory get to choose best how their seats will be distributed. This is a legal implementation thing rather than something that code can demonstrate.
