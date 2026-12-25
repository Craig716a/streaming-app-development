export const SITE_NAME = 'RebelStream';
export const DEFAULT_SITE_URL = 'https://streaming-app-development.vercel.app';
export const SITE_LOCALE = 'en_US';

export const SITE_TITLE = 'RebelStream – Find Where to Watch Movies, TV Shows, Cartoons & Anime';
export const SITE_DESCRIPTION =
  'Explore movies, TV shows, cartoons and anime on RebelStream. Browse genres, release years and streaming services, read synopses and cast lists, and see where each title is available to stream officially.';
export const SITE_INTRO = [
  'RebelStream is an online entertainment platform for movies, TV shows, cartoons and anime. Every title page brings together the synopsis, cast, seasons and episodes, genres and the streaming providers listed for your region, so you can decide what to watch without opening five other tabs.',
  'Use the genre and discovery pages below to browse by mood and format, or open the catalogue to filter by year, genre and streaming service. When a title looks right, its page links straight to the official service that carries it in your region.',
];

export const GENRES = [
  {
    slug: 'movies',
    name: 'Movies',
    heading: 'Watch Movies Online',
    title: 'Watch Movies Online – Browse Films by Genre and Year | RebelStream',
    description:
      'Browse movies online on RebelStream. Find popular films, new releases and genre picks, read synopses and see where each film is streaming.',
    mediaType: 'movie',
    genreId: null,
    sortBy: 'popularity.desc',
    itemListName: 'Popular movies right now',
    intro: [
      'RebelStream keeps a browsable movie catalogue that is built for deciding what to watch next. Films are grouped by genre, release year and popularity, so you can move from a broad question like "what is good tonight" to a specific title in a couple of clicks.',
      'Each movie page carries the synopsis, cast, runtime, genres and the streaming providers listed for your region, plus a row of related titles. Filter by year to find new releases or open a genre page when you already know the mood you are after.',
    ],
    related: ['action', 'comedy', 'drama', 'science-fiction', 'horror', 'animation'],
  },
  {
    slug: 'tv-shows',
    name: 'TV Shows',
    heading: 'Watch TV Shows and Series Online',
    title: 'Watch TV Shows Online – Series by Genre, Season and Episode | RebelStream',
    description:
      'Explore TV shows and series online on RebelStream. Browse popular series, check season and episode lists, and find where each show is streaming.',
    mediaType: 'tv',
    genreId: null,
    sortBy: 'popularity.desc',
    itemListName: 'Popular TV shows right now',
    intro: [
      'Series are organised so you can judge a show before committing to it: seasons, episode counts, episode names, air dates and status are all on the title page. Popular series, new seasons and long-running favourites sit side by side in the catalogue.',
      'Start from a genre page if you want a specific tone, or browse the full catalogue and sort by popularity or release date. Every title page also lists the providers that carry the show in your region.',
    ],
    related: ['korean-dramas', 'cartoons', 'anime', 'drama', 'comedy', 'thriller'],
  },
  {
    slug: 'action',
    name: 'Action',
    heading: 'Watch Action Movies Online',
    title: 'Watch Action Movies Online – Adventure, Crime and Hero Picks | RebelStream',
    description:
      'Watch action movies online on RebelStream: blockbusters, heist thrillers, martial arts and adventure films with synopses, cast and streaming provider info.',
    mediaType: 'movie',
    genreId: 28,
    sortBy: 'popularity.desc',
    itemListName: 'Popular action movies',
    intro: [
      'Action cinema covers a wide spectrum, from practical-stunt thrillers and heist films to superhero blockbusters and martial arts classics. This page gathers the action movies in the catalogue so you can compare tone, cast and release year at a glance.',
      'Sort through the most popular titles first, then open any film to read the synopsis, check the runtime and see which streaming services carry it in your region.',
    ],
    related: ['thriller', 'science-fiction', 'movies', 'comedy', 'fantasy'],
  },
  {
    slug: 'comedy',
    name: 'Comedy',
    heading: 'Watch Comedy Movies Online',
    title: 'Watch Comedy Movies Online – Stand-Up, Rom-Com and Slapstick | RebelStream',
    description:
      'Watch comedy movies online on RebelStream. Browse popular comedies, rom-coms, satires and family-friendly laughs with synopses and streaming availability.',
    mediaType: 'movie',
    genreId: 35,
    sortBy: 'popularity.desc',
    itemListName: 'Popular comedy movies',
    intro: [
      'Comedy is the most reliable answer to "something light tonight", but the range inside the genre is huge: sharp satires, romantic comedies, buddy movies, mockumentaries and broad slapstick all sit under the same label.',
      'Use this page to scan popular comedies, compare release years and cast lists, and jump straight to the film that fits the group you are watching with.',
    ],
    related: ['romance', 'family', 'animation', 'movies', 'drama'],
  },
  {
    slug: 'drama',
    name: 'Drama',
    heading: 'Watch Drama Movies Online',
    title: 'Watch Drama Movies Online – Award Winners and Character Stories | RebelStream',
    description:
      'Watch drama movies online on RebelStream. Browse character-driven films, biopics and award winners with synopses, cast information and streaming providers.',
    mediaType: 'movie',
    genreId: 18,
    sortBy: 'popularity.desc',
    itemListName: 'Popular drama movies',
    intro: [
      'Drama is where cinema does its most careful character work: family histories, courtroom battles, biopics, coming-of-age stories and slow-burn portraits. The genre also overlaps heavily with romance, crime and history.',
      'This page collects the dramas in the catalogue with their year, rating and synopsis so you can pick by mood, era or lead performance, then check which providers carry the film.',
    ],
    related: ['romance', 'thriller', 'korean-dramas', 'movies', 'documentaries'],
  },
  {
    slug: 'romance',
    name: 'Romance',
    heading: 'Watch Romance Movies Online',
    title: 'Watch Romance Movies Online – Love Stories and Rom-Coms | RebelStream',
    description:
      'Watch romance movies online on RebelStream. Browse romantic dramas, rom-coms and period love stories with synopses, cast and streaming provider details.',
    mediaType: 'movie',
    genreId: 10749,
    sortBy: 'popularity.desc',
    itemListName: 'Popular romance movies',
    intro: [
      'Romance on screen stretches from breezy romantic comedies to period dramas and quietly devastating break-up stories. The genre is a good entry point for discovering a lead actor or director you want to follow further.',
      'Browse the romance films below by popularity, open a title for the full synopsis and cast, and check the provider list for where to watch it in your region.',
    ],
    related: ['comedy', 'drama', 'family', 'korean-dramas', 'movies'],
  },
  {
    slug: 'horror',
    name: 'Horror',
    heading: 'Watch Horror Movies Online',
    title: 'Watch Horror Movies Online – Supernatural, Slasher and Folk Horror | RebelStream',
    description:
      'Watch horror movies online on RebelStream. Browse supernatural horror, slashers, psychological scares and monster movies with synopses and streaming info.',
    mediaType: 'movie',
    genreId: 27,
    sortBy: 'popularity.desc',
    itemListName: 'Popular horror movies',
    intro: [
      'Horror is a broad church: haunted-house films, slashers, folk horror, creature features, found footage and psychological thrillers that barely show a monster at all. Knowing which kind of scare you want makes picking far easier.',
      'The list below covers the horror titles in the catalogue with release year, rating and synopsis. Open any title to read more and see which streaming providers carry it.',
    ],
    related: ['thriller', 'science-fiction', 'fantasy', 'movies', 'tv-shows'],
  },
  {
    slug: 'thriller',
    name: 'Thriller',
    heading: 'Watch Thriller Movies Online',
    title: 'Watch Thriller Movies Online – Mystery, Crime and Suspense | RebelStream',
    description:
      'Watch thriller movies online on RebelStream. Browse crime thrillers, mysteries and psychological suspense films with synopses, cast and provider availability.',
    mediaType: 'movie',
    genreId: 53,
    sortBy: 'popularity.desc',
    itemListName: 'Popular thriller movies',
    intro: [
      'Thrillers run on tension: investigations that keep turning, conspiracies, stalker films, courtroom suspense and neo-noir. The genre overlaps with action, horror and drama, which is why the best thrillers are often hard to categorise.',
      'Scan the popular titles below, open a film for the full synopsis and cast list, and check where it is streaming before you commit to the ride.',
    ],
    related: ['horror', 'action', 'drama', 'science-fiction', 'korean-dramas'],
  },
  {
    slug: 'science-fiction',
    name: 'Science Fiction',
    heading: 'Watch Science Fiction Movies Online',
    title: 'Watch Sci-Fi Movies Online – Space, Time Travel and Cyberpunk | RebelStream',
    description:
      'Watch science fiction movies online on RebelStream. Browse space epics, time-travel puzzles, cyberpunk and dystopian sci-fi with synopses and streaming info.',
    mediaType: 'movie',
    genreId: 878,
    sortBy: 'popularity.desc',
    itemListName: 'Popular science fiction movies',
    intro: [
      'Science fiction ranges from hard sci-fi about orbital mechanics to cyberpunk cities, alien first contact and time-loop puzzles. It is also the genre where a single high-concept idea can carry an entire film.',
      'The list below gathers popular sci-fi titles in the catalogue. Open any film for the synopsis, cast and runtime, then check the provider list for where to watch it.',
    ],
    related: ['fantasy', 'action', 'thriller', 'animation', 'movies'],
  },
  {
    slug: 'fantasy',
    name: 'Fantasy',
    heading: 'Watch Fantasy Movies Online',
    title: 'Watch Fantasy Movies Online – Epic Worlds and Mythic Adventures | RebelStream',
    description:
      'Watch fantasy movies online on RebelStream. Browse epic fantasy, fairy-tale adaptations and mythic adventures with synopses, cast and streaming provider info.',
    mediaType: 'movie',
    genreId: 14,
    sortBy: 'popularity.desc',
    itemListName: 'Popular fantasy movies',
    intro: [
      'Fantasy films build entire worlds: high-fantasy epics, sword and sorcery, fairy-tale reimaginings and modern-day magic hidden inside ordinary cities. Family-friendly adventures and darker mythic stories both belong here.',
      'Browse the fantasy titles below by popularity, read the synopsis on each title page, and see which streaming providers carry the film in your country.',
    ],
    related: ['science-fiction', 'animation', 'family', 'action', 'movies'],
  },
  {
    slug: 'animation',
    name: 'Animation',
    heading: 'Watch Animated Movies Online',
    title: 'Watch Animated Movies Online – Family Animation and Anime Films | RebelStream',
    description:
      'Watch animated movies online on RebelStream. Browse family animation, stop-motion, anime features and adult animation with synopses and streaming availability.',
    mediaType: 'movie',
    genreId: 16,
    sortBy: 'popularity.desc',
    itemListName: 'Popular animated movies',
    intro: [
      'Animated features are no longer a single audience: there is hand-drawn family animation, studio CGI, stop-motion, anime features and grown-up animation with serious themes.',
      'This page collects animated films from the catalogue. Filter by year to find recent releases, or jump to the cartoons and anime series pages if you would rather start a long-running show.',
    ],
    related: ['cartoons', 'anime', 'family', 'fantasy', 'movies'],
  },
  {
    slug: 'cartoons',
    name: 'Cartoons',
    heading: 'Watch Cartoon Series Online',
    title: 'Watch Cartoons Online – Animated Series for Kids and Families | RebelStream',
    description:
      'Watch cartoon series online on RebelStream. Browse animated shows for kids, family cartoons and adult animation with season and episode details and provider info.',
    mediaType: 'tv',
    genreId: 16,
    sortBy: 'popularity.desc',
    itemListName: 'Popular cartoon series',
    intro: [
      'Cartoon series are built to be lived with: long seasons, recurring characters and episode lists you can pick through at your own pace. The category covers kids cartoons, family animation and adult animated comedies.',
      'Choose a show below to see how many seasons it has, how long each episode runs and which streaming providers carry it in your region.',
    ],
    related: ['anime', 'animation', 'family', 'tv-shows', 'comedy'],
  },
  {
    slug: 'anime',
    name: 'Anime',
    heading: 'Watch Anime Online',
    title: 'Watch Anime Online – Popular Anime Series and Films | RebelStream',
    description:
      'Watch anime online on RebelStream. Browse popular anime series, long-running shonen, slice-of-life shows and anime films with episode details and provider info.',
    mediaType: 'tv',
    genreId: 16,
    originalLanguage: 'ja',
    sortBy: 'popularity.desc',
    itemListName: 'Popular anime series',
    intro: [
      'Anime spans shonen action, slice-of-life, fantasy worlds, sci-fi and prestige films. Long-running series with hundreds of episodes sit next to single-season shows, so episode counts are worth checking before you start.',
      'This page lists Japanese-language animation in the catalogue. Open a series for the season list, episode names and air dates, or read the beginner guide if you are not sure where to start.',
    ],
    related: ['cartoons', 'animation', 'science-fiction', 'fantasy', 'tv-shows'],
  },
  {
    slug: 'documentaries',
    name: 'Documentaries',
    heading: 'Watch Documentary Films Online',
    title: 'Watch Documentaries Online – True Stories, Science and History | RebelStream',
    description:
      'Watch documentary films online on RebelStream. Browse true-crime, nature, music, science and history documentaries with synopses and streaming provider info.',
    mediaType: 'movie',
    genreId: 99,
    sortBy: 'popularity.desc',
    itemListName: 'Popular documentaries',
    intro: [
      'Documentaries cover true crime, music, sport, nature, science and recent history. Many of the strongest ones play like thrillers, which is why the genre now travels far beyond the classroom.',
      'Browse non-fiction films below, open a title for the synopsis, and check which providers carry it in your country.',
    ],
    related: ['drama', 'tv-shows', 'movies', 'thriller', 'korean-dramas'],
  },
  {
    slug: 'family',
    name: 'Family',
    heading: 'Watch Family Movies Online',
    title: 'Watch Family Movies Online – Films for All Ages | RebelStream',
    description:
      'Watch family movies online on RebelStream. Browse animated adventures, live-action family films and feel-good picks for all ages, with synopses and provider info.',
    mediaType: 'movie',
    genreId: 10751,
    sortBy: 'popularity.desc',
    itemListName: 'Popular family movies',
    intro: [
      'Family films have a hard job: they need to hold the attention of children and adults at the same time. Animation, animal adventures, live-action fantasy and gentle comedies all appear in this category.',
      'The list below is a starting point for movie night. Open a title for the full synopsis and cast, and check the providers to confirm where it is available before you settle in.',
    ],
    related: ['animation', 'cartoons', 'comedy', 'fantasy', 'movies'],
  },
  {
    slug: 'korean-dramas',
    name: 'Korean Dramas',
    heading: 'Watch Korean Dramas Online',
    title: 'Watch Korean Dramas Online – Romance, Thriller and Historical Series | RebelStream',
    description:
      'Watch Korean dramas online on RebelStream. Browse romance, thriller, historical and slice-of-life K-dramas with episode lists, air dates and streaming providers.',
    mediaType: 'tv',
    genreId: 18,
    originalLanguage: 'ko',
    sortBy: 'popularity.desc',
    itemListName: 'Popular Korean drama series',
    intro: [
      'Korean dramas usually run for a single tightly-planned season, which makes them easy to start: no decade of catch-up required. They mix romance, workplace comedy, crime thrillers and historical settings with a distinctive visual style.',
      'This page lists Korean-language drama series in the catalogue. Open a show to see the episode count and air dates, then check the provider list for where to watch it.',
    ],
    related: ['drama', 'romance', 'tv-shows', 'thriller', 'comedy'],
  },
];

export const GUIDES = [
  {
    slug: 'how-to-find-something-to-watch',
    heading: 'How to Find Something to Watch Online',
    title: 'How to Find Something to Watch Online – A Practical Guide | RebelStream',
    description:
      'A short, practical method for choosing what to watch: narrow by time, mood and format, then check seasons, episodes and streaming providers before you commit.',
    filter: { mediaType: 'movie', sortBy: 'popularity.desc' },
    itemListName: 'Trending picks to start with',
    intro: [
      'The hardest part of streaming is rarely finding a screen, it is choosing the title. A twenty-minute decision process beats scrolling for an hour, and it usually comes down to three questions: how much time do you have, what mood are you in, and do you want a story that ends tonight or one that runs for weeks?',
      'This guide turns those questions into a short routine you can run against the RebelStream catalogue every time.',
    ],
    sections: [
      {
        heading: 'Start with time, not taste',
        paragraphs: [
          'Time is the constraint that eliminates the most options. If you have ninety minutes, a film with a known runtime is a safer bet than the first episode of a dense new series. If you have an evening a week for a couple of months, a series with one or two seasons gives you momentum without a hundred-episode backlog.',
          'Films show their runtime on the title page, and series show season and episode counts, so you can filter candidates out quickly before you invest in a trailer.',
        ],
      },
      {
        heading: 'Pick a mood, then a genre page',
        paragraphs: [
          'Mood points to a genre faster than a plot description does. Want tension that resolves in one sitting? Try thriller. Want something light for a group? Comedy or family. Want a world to disappear into? Science fiction and fantasy. The genre pages list popular titles in each direction so you can compare a few candidates side by side instead of trusting one trailer.',
          'If two genres sound right, pick the narrower one. It is easier to widen a shortlist than to narrow a page of blockbusters.',
        ],
      },
      {
        heading: 'Check availability before you commit',
        paragraphs: [
          'Every title page lists the streaming providers recorded for your region, covering subscription, rental and purchase options. Confirming that a film is available in your country before you start avoids a second search later.',
          'Once you finish something, mark it as a favourite or let it stay in your watch history so the next decision starts with what you already liked.',
        ],
      },
    ],
    relatedGenres: ['movies', 'tv-shows', 'thriller', 'comedy', 'science-fiction'],
    relatedGuides: ['best-action-movies-to-stream', 'comedy-movies-for-movie-night', 'korean-dramas-guide'],
  },
  {
    slug: 'best-action-movies-to-stream',
    heading: 'Action Movies Worth Streaming Tonight',
    title: 'Best Action Movies to Stream Online – Picks and What to Look For | RebelStream',
    description:
      'How to pick a good action movie: practical-stunt thrillers, heist films and blockbusters, plus the details that tell you what kind of action film you are about to watch.',
    filter: { mediaType: 'movie', genreId: 28, sortBy: 'popularity.desc' },
    itemListName: 'Popular action movies to start with',
    intro: [
      'Action is the genre people reach for when they want momentum, but the label hides very different films: grounded stunt work, glossy blockbusters, heist movies, martial arts and one-person-army revenge tales.',
      'This guide explains what separates those styles and lists the action titles currently popular on RebelStream so you can pick deliberately rather than by poster alone.',
    ],
    sections: [
      {
        heading: 'Decide which kind of action you want',
        paragraphs: [
          'Practical-stunt thrillers favour chase choreography and minimal effects; blockbusters favour scale, spectacle and long set pieces; heist films trade blows for planning and tension. Martial arts films live and die on fight choreography, while revenge movies tend to be darker and lean on a single performance.',
          'Runtime is a useful signal too: films under two hours tend to be tighter setups, while the two-and-a-half-hour epics are usually built around multiple set pieces.',
        ],
      },
      {
        heading: 'Check the cast and the year',
        paragraphs: [
          'Action cinema moves in waves, and a lead actor or a fight choreography team often tells you more than the poster does. Release year helps as well: older titles rely more on physical stunts, newer ones on hybrid effects work.',
          'The genre pages list the release year, rating and cast so you can spot an era or a performer you already trust.',
        ],
      },
      {
        heading: 'Confirm where it is streaming',
        paragraphs: [
          'Because action titles rotate between subscription services, rental catalogues and purchase stores, check the provider list on the title page for your region before you start.',
          'If the film you wanted has moved, the related titles row underneath it usually points at something similar that is available.',
        ],
      },
    ],
    relatedGenres: ['action', 'thriller', 'science-fiction', 'movies'],
    relatedGuides: ['how-to-find-something-to-watch', 'science-fiction-and-fantasy-movies'],
  },
  {
    slug: 'comedy-movies-for-movie-night',
    heading: 'Comedy Movies for Movie Night',
    title: 'Comedy Movies for Movie Night – Choosing the Right Laugh | RebelStream',
    description:
      'Pick the right comedy for the room: satire, rom-com, buddy movies and family laughs, with the details that tell you what kind of film you are choosing.',
    filter: { mediaType: 'movie', genreId: 35, sortBy: 'popularity.desc' },
    itemListName: 'Popular comedies right now',
    intro: [
      'Comedy is the hardest genre to pick for a group, because the label covers everything from sharp satire to gentle family films. The differences are large enough that a film which lands for one audience will fall flat for another.',
      'Here is how to choose based on who is watching, followed by the comedies people are watching most on RebelStream at the moment.',
    ],
    sections: [
      {
        heading: 'Match the comedy to the room',
        paragraphs: [
          'Broad studio comedies and family animation are safest for mixed ages. Satire and dark comedy work better with an audience that is paying attention. Rom-coms and buddy movies are reliable for two people, and stand-up or sketch films are best when nobody minds an uneven pace.',
          'If you are unsure, look at the rating and the runtime: tighter runtimes usually mean a punchier, joke-per-minute structure, while longer films often mix sentiment with the comedy.',
        ],
      },
      {
        heading: 'Look beyond the poster',
        paragraphs: [
          'A good poster tells you who is in a comedy, not what kind of comedy it is. The synopsis and cast list on each title page reveal whether the film is a workplace comedy, a road movie, a high-concept premise or a romantic story with jokes.',
          'Release year matters too, because comedy ages faster than almost any other genre: what was fresh a decade ago can feel like a period piece now.',
        ],
      },
      {
        heading: 'Have a backup ready',
        paragraphs: [
          'Comedy is the genre most likely to be abandoned after twenty minutes, so pick two: one you are confident about and one that is clearly different in tone.',
          'Each title page lists streaming providers for your region plus a related titles row, which makes a backup easy to find without starting the search over.',
        ],
      },
    ],
    relatedGenres: ['comedy', 'romance', 'family', 'animation'],
    relatedGuides: ['how-to-find-something-to-watch', 'romance-movies-worth-streaming'],
  },
  {
    slug: 'romance-movies-worth-streaming',
    heading: 'Romance Movies Worth Streaming',
    title: 'Romance Movies Worth Streaming – Rom-Coms, Period Drama and More | RebelStream',
    description:
      'From romantic comedies to period dramas, discover the romance films people are watching on RebelStream, plus how to pick a love story that suits your evening.',
    filter: { mediaType: 'movie', genreId: 10749, sortBy: 'popularity.desc' },
    itemListName: 'Popular romance films to explore',
    intro: [
      'Romance is often treated as a single genre, but the difference between a screwball rom-com, a slow-burn period drama and a break-up film is enormous. The tone you choose matters more than the plot summary.',
      'This guide breaks those styles down and lists the romance titles people are watching most on RebelStream right now.',
    ],
    sections: [
      {
        heading: 'Work out which love story you actually want',
        paragraphs: [
          'Romantic comedies lean on misunderstanding and banter and usually end warmly. Period romances trade that energy for restraint, costume and longing. Drama-leaning romances are slower and often bittersweet, and ensemble films weave several couples into one narrative.',
          'A useful shortcut: check whether the film is also tagged as comedy or drama. That secondary genre tells you whether the film is built around jokes or around emotional risk.',
        ],
      },
      {
        heading: 'Cast, setting and time period',
        paragraphs: [
          'Romance lives on chemistry, so the leads and the setting matter as much as the story. A film set in a specific city or historical moment also tells you something about the version of romance you are about to watch.',
          'Title pages list the cast, release year and full synopsis, so you can judge the pairing and the era before starting.',
        ],
      },
      {
        heading: 'Where the film is available',
        paragraphs: [
          'Romance catalogues move between subscription services and rental stores frequently. The provider list on each title page shows subscription, rental and purchase options for your region so you do not plan an evening around something unavailable.',
          'For romance told across a full season, the Korean dramas page is a strong next stop.',
        ],
      },
    ],
    relatedGenres: ['romance', 'comedy', 'drama', 'korean-dramas'],
    relatedGuides: ['korean-dramas-guide', 'comedy-movies-for-movie-night'],
  },
  {
    slug: 'horror-movies-for-late-night',
    heading: 'Horror Movies for a Late Night',
    title: 'Horror Movies for Late Night – Slashers, Ghost Stories and Chillers | RebelStream',
    description:
      'Choose a horror movie by the kind of scare you want: haunted house, slasher, folk horror, monster movie or psychological chiller. Includes popular horror picks.',
    filter: { mediaType: 'movie', genreId: 27, sortBy: 'popularity.desc' },
    itemListName: 'Popular horror films right now',
    intro: [
      'Horror works best when you know what kind of scare you have signed up for. A haunted-house film and a slasher deliver completely different evenings, and both are labelled simply "horror".',
      'This guide sorts the genre by style and then lists the horror films currently popular on RebelStream, so you can pick the intensity on purpose.',
    ],
    sections: [
      {
        heading: 'Pick the type of scare',
        paragraphs: [
          'Supernatural horror relies on atmosphere, sound design and dread. Slashers are built on suspense and chase. Folk horror draws on landscape and ritual. Monster films deliver spectacle and creature design, while psychological horror keeps the threat ambiguous in the best way.',
          'If you are new to the genre, jump scares and gore are worth checking in advance: ratings and synopses usually indicate how far a film pushes both.',
        ],
      },
      {
        heading: 'Watch something under two hours',
        paragraphs: [
          'Horror is at its best when it is lean. Films in the ninety-to-110-minute range tend to keep the tension tight, which is why late-night viewing suits them better than epic runtimes.',
          'Each title page shows the runtime alongside the cast and synopsis, so you can keep the evening short and sharp.',
        ],
      },
      {
        heading: 'Have the light option ready',
        paragraphs: [
          'Not everyone in the room wants the same level of intensity. Comedy horror and animated family titles are a good fallback that keeps the group together.',
          'Provider listings for your region sit on each title page, together with related films so you can line up a second watch without breaking the mood.',
        ],
      },
    ],
    relatedGenres: ['horror', 'thriller', 'science-fiction', 'comedy'],
    relatedGuides: ['thriller-and-mystery-series', 'how-to-find-something-to-watch'],
  },
  {
    slug: 'thriller-and-mystery-series',
    heading: 'Thriller and Mystery Series to Binge',
    title: 'Thriller and Mystery Series to Binge – Whodunnits and Conspiracies | RebelStream',
    description:
      'Looking for a mystery or thriller series? Here is how to choose between whodunnits, political conspiracies and psychological thrillers, plus popular shows to start.',
    filter: { mediaType: 'tv', genreId: 9648, sortBy: 'popularity.desc' },
    itemListName: 'Popular mystery and thriller series',
    intro: [
      'Thriller series are the easiest genre to binge and the easiest to regret, because a weak mystery drags for fifteen episodes. Knowing how long a show is and how it resolves helps you pick a story that earns its length.',
      'This guide groups mystery and thriller shows by format, then lists what people are watching most on RebelStream.',
    ],
    sections: [
      {
        heading: 'Case-of-the-week versus one big story',
        paragraphs: [
          'Some mystery series resolve a new case every episode and are built for casual viewing. Others spend a whole season on one investigation, which demands more attention but delivers a bigger payoff.',
          'Episode counts and season counts on each title page tell you which model a show follows: a long first season usually points at procedural structure, while a short one usually means a single serialised mystery.',
        ],
      },
      {
        heading: 'Thriller, mystery, crime and horror',
        paragraphs: [
          'The labels sit close together. A thriller keeps the audience tense in the present, a mystery asks who did it, a crime drama follows investigators or criminals over a long arc, and horror pushes the threat past the natural.',
          'If you want a mystery with a supernatural edge, the horror page is a good next stop; for character-driven serials, try drama.',
        ],
      },
      {
        heading: 'Check the status before you commit',
        paragraphs: [
          'Nothing stings like a cliffhanger on a cancelled show. The title page lists the show status, number of seasons and last episode on record, so you can see whether a story finished or stopped.',
          'Provider availability for your region is listed on the same page, along with related titles if you would rather start something else.',
        ],
      },
    ],
    relatedGenres: ['thriller', 'drama', 'tv-shows', 'horror', 'korean-dramas'],
    relatedGuides: ['horror-movies-for-late-night', 'korean-dramas-guide'],
  },
  {
    slug: 'science-fiction-and-fantasy-movies',
    heading: 'Science Fiction and Fantasy Movies to Explore',
    title: 'Sci-Fi and Fantasy Movies to Stream – Worlds, Ideas and Adventures | RebelStream',
    description:
      'A guide to picking science fiction and fantasy films by type of idea: space, time travel, cyberpunk, high fantasy and fairy-tale, with popular titles to start.',
    filter: { mediaType: 'movie', genreId: 878, sortBy: 'popularity.desc' },
    itemListName: 'Popular science fiction movies',
    intro: [
      'Science fiction and fantasy both ask you to accept a different world, but they do it differently: sci-fi usually starts from a change in technology or physics, fantasy from magic, myth and imagined history.',
      'This guide covers the sub-types of both genres and lists the sci-fi titles people are watching most on RebelStream, along with links to fantasy and animation.',
    ],
    sections: [
      {
        heading: 'Know which idea you are signing up for',
        paragraphs: [
          'Space exploration, time travel, artificial intelligence, cyberpunk cities and dystopian futures all sit inside sci-fi, but they satisfy different appetites. Fantasy splits the same way: high fantasy epics, modern-day magic, sword and sorcery and fairy-tale retellings.',
          'If you want a fast introduction, look for films with a single strong idea rather than the ones attempting a whole universe.',
        ],
      },
      {
        heading: 'Check whether a film starts a franchise',
        paragraphs: [
          'Many modern genre films are built as the opening chapter of a series. Starting with a standalone is often more satisfying than dropping into the middle of an established world.',
          'Release year and related titles on each title page give you a sense of what came before, and whether the film stands alone.',
        ],
      },
      {
        heading: 'Other worlds beyond live action',
        paragraphs: [
          'Some of the strongest genre stories are animated: studio CGI, anime features and adult animation regularly experiment in ways live-action blockbusters cannot afford to.',
          'The animated movies, cartoons and anime pages collect those titles, and every title page lists the streaming providers available in your country.',
        ],
      },
    ],
    relatedGenres: ['science-fiction', 'fantasy', 'action', 'animation', 'anime'],
    relatedGuides: ['best-action-movies-to-stream', 'anime-series-for-beginners'],
  },
  {
    slug: 'animated-movies-for-family-night',
    heading: 'Animated Movies for Family Night',
    title: 'Animated Movies for Family Night – Picks for All Ages | RebelStream',
    description:
      'How to choose an animated film the whole family will sit through: studio CGI, hand-drawn classics, stop-motion and anime features, plus popular titles to start.',
    filter: { mediaType: 'movie', genreId: 16, sortBy: 'popularity.desc' },
    itemListName: 'Popular animated movies',
    intro: [
      'Animation has become the most reliable part of family film night because it can handle silliness and serious themes in the same scene. The range is wide, though: studio CGI, hand-drawn classics, stop-motion and anime features all feel different to watch.',
      'This guide helps you pick one for the age range in the room, followed by the animated titles people are watching most on RebelStream.',
    ],
    sections: [
      {
        heading: 'Match the film to the youngest viewer',
        paragraphs: [
          'The youngest person in the room sets the ceiling on scary scenes and the floor on how much plot they will follow. Gentle animal adventures and colourful musical films work across ages; the more ambitious, emotional stories land better with older children and adults.',
          'Ratings and synopses on each title page give a quick sense of the intensity, and runtime matters just as much for younger viewers.',
        ],
      },
      {
        heading: 'Try a different animation tradition',
        paragraphs: [
          'Studio CGI dominates box offices, but hand-drawn work, stop-motion and anime features offer some of the most distinctive images in film. Anime features in particular are a great entry point for older children and adults.',
          'If the whole family enjoys a film, the cartoons and anime series pages are natural next steps for a longer story.',
        ],
      },
      {
        heading: 'Verify the streaming provider',
        paragraphs: [
          'Family films rotate between subscription services and rental stores more often than any other category. The provider list on each title page shows what is available in your region, including rent and buy options when a film has left a subscription catalogue.',
          'For live-action family picks, the family movies page covers that side of the shelf.',
        ],
      },
    ],
    relatedGenres: ['animation', 'family', 'cartoons', 'anime'],
    relatedGuides: ['cartoons-for-all-ages', 'comedy-movies-for-movie-night'],
  },
  {
    slug: 'documentaries-worth-watching',
    heading: 'Documentaries Worth Watching',
    title: 'Documentaries Worth Watching – True Stories and Investigations | RebelStream',
    description:
      'A guide to finding documentaries you will actually finish: true crime, music, sport, nature and history, plus how to check length and availability before starting.',
    filter: { mediaType: 'movie', genreId: 99, sortBy: 'popularity.desc' },
    itemListName: 'Popular documentaries right now',
    intro: [
      'Documentaries have a discovery problem: there are thousands of them, and the titles rarely tell you what the film is actually like. The genre that works best for you depends on whether you want an investigation, a portrait, a spectacle or a useful argument.',
      'This guide maps out those types and lists the documentaries people are watching most on RebelStream.',
    ],
    sections: [
      {
        heading: 'Choose between investigation, portrait and spectacle',
        paragraphs: [
          'Investigation documentaries follow a case or a scandal and build towards a revelation. Portraits sit with an artist, athlete or public figure over months or years. Spectacle documentaries (nature, space, cities) are about images and scale, and argument documentaries push a thesis from the first scene.',
          'Knowing which one you want prevents the familiar experience of starting a slow portrait while expecting a fast-moving crime story.',
        ],
      },
      {
        heading: 'Check the runtime and the year',
        paragraphs: [
          'Documentaries range from fifty-minute festival cuts to four-hour investigations. Runtime is the clearest signal of how dense a film will be, and release year matters for anything tied to ongoing events or technology.',
          'Each title page lists runtime, release year and synopsis, so you can pick a film that fits the time you have.',
        ],
      },
      {
        heading: 'Series versus single films',
        paragraphs: [
          'Many of the biggest non-fiction stories are told as series rather than single films. If an investigation needs more than two hours, a limited series usually carries it better.',
          'The TV shows page covers non-fiction series, and provider listings for your region appear on every title page.',
        ],
      },
    ],
    relatedGenres: ['documentaries', 'tv-shows', 'drama', 'movies'],
    relatedGuides: ['thriller-and-mystery-series', 'how-to-find-something-to-watch'],
  },
  {
    slug: 'korean-dramas-guide',
    heading: 'A Guide to Korean Dramas',
    title: 'Korean Dramas Guide – Where to Start and How They Work | RebelStream',
    description:
      'New to K-dramas? How their single-season format works, the genres inside them, and how to pick a first Korean drama, plus popular series currently streaming.',
    filter: { mediaType: 'tv', genreId: 18, originalLanguage: 'ko', sortBy: 'popularity.desc' },
    itemListName: 'Popular Korean dramas to start with',
    intro: [
      'Korean dramas have a distinct format that makes them unusually easy to start: most run for a single season of twelve to twenty episodes, tell a complete story, and then end. There is no decade of catch-up before you can join in.',
      'This guide explains how the format works, what the genres inside it feel like, and lists the K-dramas people are watching most on RebelStream.',
    ],
    sections: [
      {
        heading: 'One story, one season',
        paragraphs: [
          'Because K-dramas are usually planned as complete series, they have satisfying endings and no risk of a cliffhanger that never resolves. Episodes typically run sixty to eighty minutes, so a series adds up to roughly a long film trilogy.',
          'Episode counts, air dates and status are listed on each title page, which makes planning a watch much easier than it sounds.',
        ],
      },
      {
        heading: 'Find the genre inside the drama',
        paragraphs: [
          'K-dramas mix tones freely: a romance can turn into a thriller, a workplace comedy can become a family saga, and historical dramas carry their own costume and court-politics conventions. The secondary genre is the fastest way to choose.',
          'Use the Korean dramas page to compare popular titles, or browse romance, thriller and drama if you want a specific flavour first.',
        ],
      },
      {
        heading: 'Check subtitles and availability',
        paragraphs: [
          'Availability changes by region, and non-Korean viewers should check the audio and subtitle options on the service carrying the show. The provider list on each title page shows the services recorded for your country.',
          'If you enjoy a series, the related titles row underneath is the quickest way to find your next one.',
        ],
      },
    ],
    relatedGenres: ['korean-dramas', 'tv-shows', 'romance', 'drama', 'thriller'],
    relatedGuides: ['romance-movies-worth-streaming', 'thriller-and-mystery-series'],
  },
  {
    slug: 'anime-series-for-beginners',
    heading: 'Anime Series for Beginners',
    title: 'Anime for Beginners – Where to Start with Anime Series | RebelStream',
    description:
      'New to anime? How to choose a first series by genre, how episode counts work, and which popular shows are good entry points on RebelStream.',
    filter: { mediaType: 'tv', genreId: 16, originalLanguage: 'ja', sortBy: 'popularity.desc' },
    itemListName: 'Popular anime series to try',
    intro: [
      'Anime is not a genre, it is an entire medium with its own genres, from quiet slice-of-life stories to fantasy adventures and science fiction. That is why the usual advice, "start with a classic", is not very helpful without knowing what you already like.',
      'This guide helps you pick a first series by matching anime to the live-action genres you already enjoy, then points to what people are watching most on RebelStream.',
    ],
    sections: [
      {
        heading: 'Start from your existing taste',
        paragraphs: [
          'If you like action films, try a shonen adventure with a clear goal and escalating fights. If you like drama, try a slice-of-life or coming-of-age series. If you like science fiction, look for shows built around a single speculative idea. If you like fantasy, you will find whole catalogues of world-building.',
          'The main thing to check first is length: some series run to hundreds of episodes, while many modern shows finish in twelve or twenty-four.',
        ],
      },
      {
        heading: 'How to read an anime series page',
        paragraphs: [
          'Seasons and episode lists are the key details. A short series is a low-risk first watch, and episode titles often reveal whether a show is episodic or serialised.',
          'Air dates and status also tell you whether a series is finished, which matters if you would rather not wait for new episodes.',
        ],
      },
      {
        heading: 'Subtitles, dubs and where to watch',
        paragraphs: [
          'Many anime series are available with both original Japanese audio and an English dub, and the versions differ in tone. Check what the service in your region offers before you start.',
          'The provider list on each title page shows the streaming services recorded for your country, along with related titles you can queue next.',
        ],
      },
    ],
    relatedGenres: ['anime', 'cartoons', 'animation', 'science-fiction', 'fantasy'],
    relatedGuides: ['animated-movies-for-family-night', 'science-fiction-and-fantasy-movies'],
  },
  {
    slug: 'cartoons-for-all-ages',
    heading: 'Cartoons for All Ages',
    title: 'Cartoon Series for All Ages – Family Animation and Adult Cartoons | RebelStream',
    description:
      'How to pick a cartoon series for kids, families or adults: episodic versus serialised shows, episode length and how to check where each show is streaming.',
    filter: { mediaType: 'tv', genreId: 16, sortBy: 'popularity.desc' },
    itemListName: 'Popular cartoon series',
    intro: [
      'Cartoon series are the most flexible option for a household watching together: episode lengths are short, seasons are long, and you can drop in and out. But the category runs from preschool shows to adult animated comedy, so it pays to check the target audience.',
      'This guide explains the differences and lists the cartoon series people are watching most on RebelStream.',
    ],
    sections: [
      {
        heading: 'Short episodes, long seasons',
        paragraphs: [
          'Cartoons are usually built from many short episodes rather than a single long story arc. That is great for after-school viewing, where a twenty-two-minute episode is exactly the right length.',
          'Episode lists, season counts and runtime are shown on each title page, so you can see quickly whether a show is bite-sized or a long serialised epic.',
        ],
      },
      {
        heading: 'Kids, family and adult animation',
        paragraphs: [
          'Preschool and kids cartoons are gentle and episodic. Family animation layers in jokes for adults and often tells a longer arc. Adult animation leans into satire and sharper comedy. Ratings and synopses are the quickest way to tell them apart.',
          'If you want Japanese animation specifically, the anime page covers that tradition separately.',
        ],
      },
      {
        heading: 'Check the provider for your region',
        paragraphs: [
          'Animated series move between streaming services frequently, and a show that is on one service in the US may be on a different one elsewhere. The provider list on each title page covers subscription, rental and purchase options for your country.',
          'If a show is unavailable where you are, the related titles row lists alternatives in the same style.',
        ],
      },
    ],
    relatedGenres: ['cartoons', 'anime', 'animation', 'family'],
    relatedGuides: ['anime-series-for-beginners', 'animated-movies-for-family-night'],
  },
];

export const genreBySlug = (slug) => GENRES.find((genre) => genre.slug === slug) || null;
export const guideBySlug = (slug) => GUIDES.find((guide) => guide.slug === slug) || null;

export const genresForSlugs = (slugs = []) =>
  slugs.map((slug) => genreBySlug(slug)).filter(Boolean);

export const guidesForSlugs = (slugs = []) =>
  slugs.map((slug) => guideBySlug(slug)).filter(Boolean);

export const guidesForGenre = (genre) =>
  GUIDES.filter((guide) => (guide.relatedGenres || []).includes(genre.slug));
