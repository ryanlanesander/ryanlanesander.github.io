import { useState } from 'react';
import { Box, Container, Heading, Text, VStack, HStack, Button, Divider } from '@chakra-ui/react';

const SERIF = `'Cormorant Garamond', 'Cardo', Georgia, serif`;
const INK = '#ECE6D6';      // bone-white, like a festival programme
const DIM = 'rgba(236,230,214,0.6)';
const ACCENT = '#C9A86A';   // tarnished brass

const COUNT_KEY = 'filmes:encouragements';

// One of these appears each time a reader presses "encourage me".
const PUT_DOWNS = [
  'Somewhere, a hedge fund manager has just realised he has never once cried at a film.',
  'A management consultant has billed four hours for a slide titled "Synergy (cont.)". It has no mise en place.',
  'A private equity partner owns three vineyards and cannot name a single Bergman picture.',
  'An investment banker has been told his yacht is "the second-nicest one here."',
  'A corporate lawyer\'s billable hours are, cinematically speaking, all coverage and no long takes.',
  'A dermatologist in Scottsdale still thinks "Kuleshov" is a vodka.',
  'A tech VP just said "let\'s take this offline" in a meeting that was already offline.',
  'A cardiac surgeon has a perfect heart rate and has never once been moved by a dolly zoom.',
  'A crypto founder\'s hoodie costs $900 and has the visual grammar of a parking garage.',
  'A senior vice president of strategy has no strategy and is not senior to anyone who matters.',
  'An orthodontist with a lake house was just outbid on a second lake house.',
  'A quant\'s algorithm has achieved 31% annual returns and zero diegetic sound.',
  'A Big Four partner owns a Tesla and still mispronounces "auteur" (as "auto-er").',
  'A pharmaceutical executive watched a three-hour Tarkovsky film at 2x speed and called it "a bit slow."',
  'A chief marketing officer has never had an original thought, only a rebrand of one.',
  'A real-estate developer\'s new tower is, compositionally, a Dutch angle with a gym.',
  'An anesthesiologist puts people to sleep for a living and is still less soporific than his dinner-party small talk.',
  'A startup CEO describes his company as "Uber for crabs." Michael Douglas would never.',
];

const RATING = '★★★★½';

function Para({ children, ...rest }) {
  return (
    <Text fontFamily={SERIF} fontSize={{ base: 'lg', md: 'xl' }} lineHeight="1.75" color={INK} {...rest}>
      {children}
    </Text>
  );
}

function DropCap({ letter }) {
  return (
    <Box
      as="span"
      float="left"
      fontFamily={SERIF}
      fontSize={{ base: '5xl', md: '6xl' }}
      lineHeight="0.85"
      pr={2}
      pt={1}
      color={ACCENT}
    >
      {letter}
    </Box>
  );
}

function PullQuote({ children }) {
  return (
    <Box borderLeft={`2px solid ${ACCENT}`} pl={6} my={4}>
      <Text fontFamily={SERIF} fontStyle="italic" fontSize={{ base: '2xl', md: '3xl' }} lineHeight="1.3" color={ACCENT}>
        {children}
      </Text>
    </Box>
  );
}

function Review() {
  return (
    <Box as="article">
      <VStack spacing={2} align="center" textAlign="center" mb={10}>
        <Text fontFamily={SERIF} letterSpacing="0.35em" fontSize="xs" textTransform="uppercase" color={DIM}>
          Review № I &nbsp;·&nbsp; Projected in 35mm, as God and Bresson intended
        </Text>
        <Heading as="h2" fontFamily={SERIF} fontWeight="400" fontStyle="italic" fontSize={{ base: '4xl', md: '6xl' }} color={INK} lineHeight="1.1">
          Carapace
        </Heading>
        <Text fontFamily={SERIF} fontSize="lg" color={DIM} fontStyle="italic">
          (or, <i>The Ten Thousand Claws of Michael Douglas</i>)
        </Text>
        <Text fontFamily={SERIF} fontSize="sm" letterSpacing="0.2em" textTransform="uppercase" color={DIM} pt={2}>
          dir. Ingeborg Vasskog-Thibault &nbsp;·&nbsp; 2026 &nbsp;·&nbsp; 194 min &nbsp;·&nbsp; 1.33:1
        </Text>
        <Text fontSize="2xl" color={ACCENT} pt={2} aria-label="Four and a half stars">
          {RATING}
        </Text>
        <Text fontFamily={SERIF} fontSize="xs" color={DIM} fontStyle="italic">
          (I do not believe in stars. Stars are for the bourgeoisie. And yet.)
        </Text>
      </VStack>

      <VStack spacing={6} align="stretch">
        <Para>
          <DropCap letter="T" />
          here is a moment, roughly forty minutes into <i>Carapace</i>, when Michael Douglas kneels
          on a wet Breton shoreline at magic hour and extends a single, trembling index finger toward
          a hermit crab. The crab accepts. The camera does not cut. It does not dare. What follows is
          an eleven-minute long take of such unbroken tenderness that I was forced to remove my
          scarf, and then, later, to put it back on, and then to remove it again. This is cinema.
          Everything else is merely television that has been to university.
        </Para>

        <Para>
          The premise, for the uninitiated (and I suspect, reader, you are uninitiated), is deceptively
          simple: a man, played by Douglas with a weathered, almost <i>tidal</i> restraint, resolves to
          befriend every crab in the world. All of them. Fiddler, hermit, Dungeness, king, the little
          ones who live in the rocks and seem embarrassed. Vasskog-Thibault stages each encounter
          with a mise en place so rigorous, so painstakingly arranged, that one feels the
          director has personally set out every grain of sand in its own small ramekin before
          calling "action."
        </Para>

        <Para>
          And for the first act, Douglas succeeds. The montage of friendships is a triumph of
          Eisensteinian collision: crab, man, crab, man, a match cut from a claw to a handshake that
          I would place alongside the bone-to-satellite of <i>2001</i> and, frankly, above it. The
          score is entirely non-diegetic cello, until it isn't. (I will not spoil it. I will only say:
          the crabs were humming all along.)
        </Para>

        <PullQuote>
          "One crab refuses him. And in that refusal, the film finds its soul, its spine, and its exoskeleton."
        </PullQuote>

        <Para>
          But one crab refuses. A grizzled Atlantic rock crab, credited only as <i>Le Crabe</i>, who
          meets Douglas's outstretched finger with a single, devastating sideways step. Vasskog-Thibault
          punctuates the rejection with a slow dolly zoom, the background stretching away behind
          Douglas like his own receding hope, and I confess I gasped audibly, which earned me a
          look from a man in the row ahead of me who was, I could tell, not a serious person.
        </Para>

        <Para>
          The second act is where lesser critics will lose the thread. Through a twist of fate that I
          can only describe as Bressonian (a capsized dinghy, an ill-timed tide, a seagull of
          ambiguous moral alignment), Douglas and Le Crabe find themselves adrift together and
          then stranded on a long overland journey across what appears to be most of Portugal. The
          aspect ratio never changes. It does not need to. The frame is already a prison, and the
          two of them are already inside it.
        </Para>

        <Para>
          Here the mise en place becomes almost unbearably intimate. Watch how the cinematographer
          (the great Ottavio Lunde-Marsh, shooting on anamorphic glass he reportedly found in a
          monastery) arranges the frame before each scene: Douglas stage left, the crab stage right,
          a single tin cup of seawater precisely between them, prepped and measured, waiting. Every
          ingredient of the shot is chopped and laid out in advance. It is mise en place as a moral
          philosophy. Wes Anderson could never.
        </Para>

        <Para>
          The chiaroscuro in the campfire sequences deserves its own monograph, and I intend to write
          one. Douglas's face, half in shadow, half in flicker; the crab, wholly in shadow, as is its
          nature. A rack focus pulls us from man to crustacean and back again, over and over, until
          we are no longer sure who is in focus and who is merely <i>depth of field</i>. Is the crab
          the protagonist? Were we the crab all along? (Yes. Obviously yes. Keep up.)
        </Para>

        <PullQuote>
          "By the final reel, I was no longer watching a film. The film was watching me. Sideways."
        </PullQuote>

        <Para>
          I will not reveal the denouement except to say that it takes place on the same Breton
          shoreline where the film began, now shot handheld, cinéma vérité, as if the camera itself
          has learned to trust. Douglas has befriended, by the film's own title-card accounting,
          every crab on Earth. But it is only Le Crabe who climbs, unbidden, onto his shoulder. The
          leitmotif returns. The fourth wall does not so much break as gently <i>molt</i>. I wept
          in a way I have not wept since I first saw a Tarkovsky film without subtitles and
          understood it completely anyway.
        </Para>

        <Para>
          Are there flaws? Of course. A twelve-minute sequence in which the crab watches a sunset
          could have been fourteen minutes. The blocking in the Lisbon tram scene is, at times,
          merely excellent. And I would have liked the film's final mise en place (a shot I won't
          describe, except that it involves two bowls and a lemon) to linger even longer. But these
          are the quibbles of a man who has simply seen too many films, which is to say: a man who
          has seen exactly enough.
        </Para>

        <Para>
          <i>Carapace</i> is not a film about crabs. It is a film about the shells we build, the
          friends who refuse us, and the strange tides that put us in the same dinghy anyway. It is
          the best film of the year. It may be the best film of my lifetime, which, as this
          publication's title suggests, is the only lifetime that concerns me.
        </Para>

        <Text fontFamily={SERIF} fontStyle="italic" fontSize="lg" color={DIM} textAlign="right" pt={2}>
          Now screening at one (1) arthouse cinema, Tuesdays only, by appointment.
        </Text>
      </VStack>
    </Box>
  );
}

function Encourage() {
  const [count, setCount] = useState(() => {
    try {
      return Number(localStorage.getItem(COUNT_KEY)) || 0;
    } catch {
      return 0;
    }
  });
  const [line, setLine] = useState(null);

  const encourage = () => {
    let next;
    do {
      next = PUT_DOWNS[Math.floor(Math.random() * PUT_DOWNS.length)];
    } while (next === line && PUT_DOWNS.length > 1);
    setLine(next);
    setCount((c) => {
      const n = c + 1;
      try { localStorage.setItem(COUNT_KEY, String(n)); } catch { /* fine */ }
      return n;
    });
  };

  return (
    <VStack spacing={5} align="center" textAlign="center" pt={4}>
      <Heading as="h3" fontFamily={SERIF} fontWeight="400" fontStyle="italic" fontSize={{ base: '2xl', md: '3xl' }} color={INK}>
        A note from the critic
      </Heading>
      <Text fontFamily={SERIF} fontSize={{ base: 'md', md: 'lg' }} color={DIM} maxW="560px" lineHeight="1.7">
        It is really hard to be vulnerable and share my thoughts on a page like this. Criticism is
        a lonely art, and the cinema is a dark room. If this review meant something to you, I could
        use the encouragement. Each press of the button below puts down one person with a
        high-paying job, somewhere in the world. It is the least you can do. It is, in fact, the
        only thing you can do.
      </Text>
      <Button
        onClick={encourage}
        size="lg"
        fontFamily={SERIF}
        fontSize="xl"
        letterSpacing="0.15em"
        textTransform="uppercase"
        bg="transparent"
        color={ACCENT}
        border={`1px solid ${ACCENT}`}
        borderRadius="0"
        px={10}
        _hover={{ bg: ACCENT, color: '#0d0c0a', transform: 'none' }}
        _active={{ transform: 'scale(0.97)' }}
      >
        Encourage me
      </Button>
      <Box minH="5em" maxW="560px" aria-live="polite">
        {line && (
          <VStack spacing={2}>
            <Text fontFamily={SERIF} fontStyle="italic" fontSize={{ base: 'lg', md: 'xl' }} color={INK}>
              {line}
            </Text>
            <Text fontFamily={SERIF} fontSize="sm" color={DIM}>
              Thank you. I feel seen.
            </Text>
          </VStack>
        )}
      </Box>
      <Text fontFamily={SERIF} fontSize="xs" letterSpacing="0.25em" textTransform="uppercase" color={DIM}>
        High earners humbled by you: {count.toLocaleString()}
      </Text>
    </VStack>
  );
}

export default function FilmesOfALifetime() {
  return (
    <Box bg="#0d0c0a" minH="calc(100vh - 48px)" mt={-4} mb={-12} position="relative">
      <Container maxW="760px" py={{ base: 12, md: 20 }} px={6}>
        <VStack spacing={3} align="center" textAlign="center" mb={{ base: 12, md: 16 }}>
          <Text fontFamily={SERIF} letterSpacing="0.5em" fontSize="xs" textTransform="uppercase" color={DIM}>
            A Journal of Cinema, Memory &amp; Light
          </Text>
          <Heading as="h1" fontFamily={SERIF} fontWeight="400" fontSize={{ base: '5xl', md: '7xl' }} color={INK} letterSpacing="0.02em" lineHeight="1">
            Filmes <Box as="span" fontStyle="italic" color={ACCENT}>of a</Box> Lifetime
          </Heading>
          <Text fontFamily={SERIF} fontStyle="italic" fontSize="lg" color={DIM} maxW="520px">
            "The cinema is not a window. It is a mirror that has read Deleuze."
          </Text>
          <HStack spacing={4} pt={2} color={DIM} fontFamily={SERIF} fontSize="xs" letterSpacing="0.3em" textTransform="uppercase">
            <Text>Est. MMXXVI</Text>
            <Text>·</Text>
            <Text>No Blockbusters</Text>
            <Text>·</Text>
            <Text>No Popcorn</Text>
          </HStack>
        </VStack>

        <Divider borderColor="rgba(201,168,106,0.35)" mb={12} />
        <Review />
        <Divider borderColor="rgba(201,168,106,0.35)" my={14} />
        <Encourage />
      </Container>
    </Box>
  );
}
