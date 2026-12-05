# Human copy guide for OverSummoned

Dean's test: would a real person say this out loud, and would anyone get it on the first read? If not, rewrite it.

## What the research says works

1. **Examples beat adjectives.** Anthropic's docs call a few well-made examples one of the most reliable ways to steer tone, and say to use 3 to 5 that match the real task. They also warn that the model copies whatever the examples do, so every example must be one you would actually ship. A vague ask like "sound natural" gives the model nothing to copy. A sample does.
2. **Say what to do, then ban the worst offenders.** Anthropic says to describe the wanted output, not only forbid. Writers of anti-AI prompts add that a short list of named words and patterns beats a paragraph about tone.
3. **Facts, not hot air.** Ogilvy: "I gave the facts, not hot air, no adjectives." Replace every adjective with a number, a name or a thing the player can see.
4. **Plain words.** Orwell: never use a figure of speech you are used to seeing in print, cut any word you can, prefer short words and the active voice. Plain-language guidance adds present tense and no hidden verbs ("we analyze," not "we conduct an analysis").
5. **Banned words age fast.** Wikipedia's field guide shows "delve" faded in 2025 while new tells (quietly, steady, foster, leverage) rose in 2026. So ban the patterns too: "not just X, it's Y," lists of three, "serves as," and tacked-on "-ing" phrases that add fake importance.
6. **Claude has its own tells.** One 2026 study (from a vendor that sells a rewriting tool) found Claude overuses "plenty of," "roughly," "genuinely," "here's," "rather than," unasked bullets and bold, and even sentence lengths. Claude rarely uses em dashes. Vary sentence length. Start some sentences with And, But or So.
7. **Writing as one person helps.** Give the writer a real voice (Smudge) and a reader (a player on their phone).
8. **Models are poor at editing themselves.** They fix what they are told to look for, then keep the same rhythm. A human read-aloud pass still matters.

## Game copy that works

- Supercell's balance notes use one pattern: name, the change with numbers, one plain sentence of why. ("Cannon: Damage 212 → 202. We're reducing its damage so it's less of an all-rounder.")
- Riot opens patch notes with a short overview for people who will not read the rest.
- Vampire Survivors' store page gives concrete tips ("Refund power-ups often, it's free").
- Caution: big store pages still contain stock lines ("Unleash the fury," "maximum skillage"). Copy their facts and structure, never their hype.

## Banned words and patterns

- Words: delve, tapestry, testament, landscape, realm, journey, elevate, unleash, unlock the power, embark, dive in, seamless, robust, vibrant, pivotal, crucial, game-changer, next level, immersive, epic (unless literal), whisper, echo, dance, symphony.
- Claude habits: plenty of, roughly, genuinely, truly, essentially, rather than, "Here's".
- Patterns: "It's not just X, it's Y"; lists of three adjectives; a closing line that sums up; "Whether you're X or Y"; questions the copy answers itself; metaphors about rivers, ink, ash, threads or fate; one-line cryptic zingers; dry understatement jokes; em dashes; stacked exclamation marks; emoji strings.
- Content: never name tech, backend, vendors, or how things work behind the scenes. Never invent a feature, number or lore.

## Good vs bad

The good lines show shape only. Swap in real facts from the repo.

| Type | Bad | Good |
|---|---|---|
| Patch note | "A subtle recalibration of [hero name]'s power curve elevates the early game." | "[Hero name] now deals [number] more damage in the first [number] stages." |
| Landing blurb | "Embark on an unforgettable journey where every pull tells a story." | "Build a team of [heroes]. Send them out. Come back to see what they earned." |
| Discord post | "Exciting news, adventurers! A new chapter dawns today." | "New update is live. [One plain sentence on the biggest change.] Tell us what you think in [channel]." |
| Item description | "A relic whispering of forgotten dawns." | "[Item name]. +[number] [stat]. Drops from [source]." |
| Smudge line | "The winds shift, friend. Fate rolled a new die." | "Patch is live. [Hero name] hits harder now. Go test it. If it breaks, tell me and I'll yell at the right person." |

## Before you send

Read it aloud. Cut anything that would fit in any other game's post. Check every claim against the repo. Keep a real joke only if a stranger would laugh without explanation.

# Sources actually read (fetched or read as search excerpts, Dec 4, 2026)

- https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/claude-4-best-practices : Anthropic. Examples are among the most reliable ways to steer tone, use 3 to 5 relevant diverse examples in tags, give a role, say what to do instead of what not to do, match prompt style to output style, self-check before finishing.
- https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/claude-4-best-practices : Older Anthropic version, read as a search excerpt. Models pay close attention to examples, so examples must show only behavior you want.
- https://developers.openai.com/api/docs/guides/prompt-guidance : OpenAI. Define personality (tone, warmth, humor) separately from collaboration style, give the outcome, and write for the actual reader with their terminology, active voice, key points first.
- https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing : Field guide to AI tells. Word lists by era (delve, tapestry, testament, pivotal, later quietly, steady, foster, leverage), negative parallelisms ("not just X, but Y"), rule of three, "serves as" instead of "is", tacked-on "-ing" analysis, formatting tells. Warns that word lists age and that humans and detectors are unreliable.
- https://zavus.ai/guides/make-claude-write-like-a-human/ : Vendor blog (sells a rewriting tool, so treat its claims with care). Claude's own tells: "plenty of", "roughly", "genuinely", "here's", "rather than", uniform sentence length, unasked bold and bullets; few em dashes. Rules to vary sentence length, allow And/But/So openers, cut "isn't" corrections. Notes a model editing itself keeps its own rhythm.
- https://productized.nl/en/blog/anti-ai-writing-style-guide : Vendor-style blog. Concrete ban-list template (openers, filler phrases, empty adjectives, summary closers). Its Stanford statistic was not checked, so I did not use it.
- https://www.actmorehuman.com/guides/how-to-make-claude-sound-more-human : Read as a search excerpt. Name the habit, not the mood ("be casual" is too vague); start with the answer; hedge once; no closing summary.
- https://danielthegoldman.com/blog/how-i-write-ai-content-with-claude-without-sounding-like-ai/en/ : Read as a search excerpt. Brief with one claim, real examples, 3 to 5 samples of the writer's voice, a banned list, then a read-aloud edit pass.
- https://www.thefabulous.co/pod/knowledge-project/david-ogilvys-7-persuasion-lessons-explained/ : Read as a search excerpt. Ogilvy: "I gave the facts, not hot air, no adjectives"; specifics are more credible than generalities; write to one person in plain language.
- https://ricardovice.substack.com/p/ogilvy-on-advertising : Read as a search excerpt of notes on Ogilvy on Advertising. Specifics beat generalities (the Sears 5 percent example).
- https://www.orwell.ru/library/essays/politics/english/e_polit : Orwell, "Politics and the English Language". The six rules (no stock figures of speech, short words, cut words, active voice, no jargon) and the scrupulous writer's questions.
- https://digital.gov/guides/plain-language/writing/ : US plain-language guide. Active voice, present tense, shorter words, avoid hidden verbs.
- https://supercell.com/en/games/clashroyale/blog/release-notes/april26-balance-changes/ : Supercell Clash Royale notes. Pattern of card name, numeric change, one plain sentence of why; short sign-off.
- https://www.leagueoflegends.com/en-us/news/game-updates/patch-26-1-notes/ : Riot patch 26.1 notes. Brief overview at the top for skimmers, then per-change reasoning with X to Y numbers. Also an example of how long notes get, which Dean does not want.
- https://store.steampowered.com/api/appdetails?appids=1794680 : Vampire Survivors store text (Steam data). Concrete "Starting Tips" in plain sentences.
- https://store.steampowered.com/api/appdetails?appids=1267910 : Melvor Idle store text. Useful for facts and structure; some lines ("maximum skillage") are the kind of hype to avoid.
- https://store.steampowered.com/api/appdetails?appids=1145360 : Hades store text. Clear structure, but headings like "Unleash the fury of Olympus" are stock phrasing; do not copy.
- https://store.steampowered.com/api/appdetails?appids=646570 and https://store.steampowered.com/app/2379780/Balatro/ : Slay the Spire and Balatro store text. Balatro's first line ("The poker roguelike.") is short and plain; its later body copy is more stock-adjectives.
- https://store.steampowered.com/news/app/1794680 (via the Steam news API) : Vampire Survivors patch posts. Plain "Fixed X" lines and a light, obvious joke in a release post.
- https://bugnet.io/blog/how-to-write-patch-notes-players-actually-read : Read as a search excerpt only (the page fetch returned the blog index). Lead with the two or three biggest changes, write what players notice, and be specific.
- https://dev.to/lilnickyai/your-patch-notes-put-players-to-sleep-teach-chatgpt-to-write-ones-they-actually-read-3946 : Read as a search excerpt. Patch-note prompt template: player language, drop refactors, keep it skimmable in 30 seconds, check every line against real commits because models invent fixes.
- https://www.jamescavinwrites.com/2025/01/stop-wasting-your-item-descriptions.html and https://azhdarchid.com/the-ancient-secrets-of-writing-item-descriptions/ : Read as search excerpts. Item text should say something new and be brief. Flavor text is only for games where players want it, so for OverSummoned keep item text factual unless asked.
