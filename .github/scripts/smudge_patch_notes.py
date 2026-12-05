#!/usr/bin/env python3
"""Decide whether a push to main deserves a patch note, and build the embed.

The push event (github.event.commits) is the source of commit messages and
changed files. This script never sees the Discord webhook and never calls out.

A commit is noise when it is a merge, the subject starts with "chore",
the message contains [skip discord], or every path it touches is outside
the live game. Noise commits never appear in the note.

Of what remains, the note posts at most three player-facing lines. A line is
the commit's `Player note:` text when the body has one, otherwise the subject.
Technical subjects (refactors, internal tooling, file renames) are left out.
Lines are copied from the commit. They are not rewritten.

The intro is Smudge's mood for that day. The mood comes from the date.
The change lines under it stay factual.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from datetime import date, datetime, timezone
from pathlib import Path

REPO_WEB = 'https://github.com/Thievn/OverSummoned-game'
COMPARE_PREFIX = REPO_WEB + '/compare/'
TITLE = 'Patch notes'
COLOR = 0x1F7A6B  # deep teal, close to his hood
MAX_CHANGES = 3
MAX_SUBJECT_LEN = 220
MAX_DESC = 1500

MOODS = ('good', 'grumpy', 'tired', 'neutral')
# One mood for the whole post. Four lines each, 16 total.
# Words he would actually say. No invented phrases.
INTROS = {
    'good': (
        "Good news, summoners. I'm in a great mood and the update is live.",
        "I'm in a great mood today. Update's live. Go pull something.",
        "Good day over here. The patch is up, and I'm not complaining for once.",
        "Hey summoners. Good mood today. The update is live.",
    ),
    'grumpy': (
        "I didn't sleep and the summoning circle is still smoking, but fine. Update's live.",
        "I'm annoyed, the ledger is a mess, and the update is still live.",
        "Bad day. Update's live. Don't make me read this out loud.",
        "The summoning circle can wait. I'm grumpy and the patch is up.",
    ),
    'tired': (
        'Another patch. I just finished cleaning up after the last one.',
        "I'm tired. Update's live. That's the whole speech.",
        'Long day of pulls and loot. The patch is up.',
        "I was ready to sleep. Update's live anyway.",
    ),
    'neutral': (
        "Update's in. This is what changed.",
        'New update is live.',
        'Patch is up. This is what changed.',
        'Summoners, the update is live. Here are the changes.',
    ),
}

# What the live site actually serves to players. docs/, .github/, source art,
# the desktop projects, plans, and Dean's test pages are not in this set.
GAME_DIRS = (
    'js/',
    'css/',
    'data/',
    'assets/',
    'art/',
    'heroes/',
    'places/',
    'game-assets/',
    'api/',
)
GAME_FILES = {
    'play.html',
    'index.html',
    'login.html',
    'lore.html',
    'story.html',
    'roadmap.html',
    'steam.html',
    'offline.html',
    'desktop-pet.html',
    'privacy.html',
    'terms.html',
    'sw.js',
    'version.json',
    'site.webmanifest',
}

MERGE_SUBJECT = re.compile(
    r'^merge (pull request|branch|remote-tracking branch|commit)\b',
    re.IGNORECASE,
)
CONVENTIONAL = re.compile(
    r'^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)'
    r'(\([^)]+\))?!?:\s+',
    re.IGNORECASE,
)
SKIP_TAG = re.compile(r'\[skip discord\]', re.IGNORECASE)
PLAYER_NOTE = re.compile(r'^player note:\s*(.*)$', re.IGNORECASE)
# These conventional types are internal. A Player note on the same commit can still post.
TECH_TYPE = re.compile(
    r'^(refactor|test|build|ci)(\([^)]+\))?!?:\s+',
    re.IGNORECASE,
)
TECH_WORDS = re.compile(
    r'\b(refactor(?:ing|ed|s)?|renames?|renamed|tooling|internal)\b',
    re.IGNORECASE,
)
RAW_LEAD = re.compile(r'^(wip|tmp|asdf|xxx|todo|fixup|squash)\b', re.IGNORECASE)
FILEISH = re.compile(
    r'\.(js|mjs|css|html|json|webp|png|gif|py|md|yml|yaml|ts|tsx)\b',
    re.IGNORECASE,
)
SHA_RE = re.compile(r'^[0-9a-fA-F]{7,40}$')
FULL_SHA_RE = re.compile(r'^[0-9a-fA-F]{40}$')
COMPARE_RE = re.compile(r'^[0-9a-fA-F]{7,40}\.{2,3}[0-9a-fA-F]{7,40}$')


class Commit:
    def __init__(self, sha, message, files):
        self.sha = (sha or '').strip().lower()
        self.message = message or ''
        self.files = files


class Decision:
    def __init__(self, should_post, reason, payload=None):
        self.should_post = should_post
        self.reason = reason
        self.payload = payload


def norm_path(path):
    text = str(path).replace('\\', '/').strip()
    while text.startswith('./'):
        text = text[2:]
    if text.startswith('/'):
        text = text[1:]
    return text


def is_game_file(path):
    text = norm_path(path)
    if not text or text.endswith('/'):
        return False
    lower = text.lower()
    if lower.endswith('.md') or lower.endswith('.markdown'):
        return False
    if text in GAME_FILES:
        return True
    return any(text.startswith(prefix) for prefix in GAME_DIRS)


def subject_of(message):
    line = message.replace('\r\n', '\n').replace('\r', '\n').split('\n', 1)[0]
    return line.strip()


def commit_files(raw):
    files = []
    if not isinstance(raw, dict):
        return files
    for key in ('added', 'removed', 'modified'):
        values = raw.get(key) or []
        if not isinstance(values, list):
            continue
        for value in values:
            if isinstance(value, str) and value.strip():
                files.append(norm_path(value))
    return files


def commits_from_event(event):
    raw_list = event.get('commits')
    if not isinstance(raw_list, list):
        return []
    commits = []
    seen = set()
    for raw in raw_list:
        if not isinstance(raw, dict):
            continue
        sha = str(raw.get('id') or raw.get('sha') or '').strip().lower()
        if sha and sha in seen:
            continue
        if sha:
            seen.add(sha)
        message = raw.get('message')
        if not isinstance(message, str):
            message = ''
        commits.append(Commit(sha, message, commit_files(raw)))
    return commits


def is_zero_sha(sha):
    return bool(sha) and bool(re.fullmatch(r'0+', sha))


def short_sha(sha):
    text = (sha or '').strip().lower()
    if SHA_RE.fullmatch(text) and not is_zero_sha(text):
        return text[:7]
    return ''


def merge_shas_from_checkout(repo_root, after):
    """If the tip commit is in this checkout and has two parents, it is a merge.

    A depth-1 checkout still has that commit object, so this does not fetch.
    """
    sha = (after or '').strip().lower()
    if repo_root is None or not SHA_RE.fullmatch(sha) or is_zero_sha(sha):
        return set()
    root = Path(repo_root)
    if not (root / '.git').exists():
        return set()
    # cat-file only reads the commit object, which a depth-1 checkout still has.
    # rev-parse on ^@ can fail in a shallow clone when the parent objects are absent.
    try:
        shown = subprocess.run(
            ['git', '-C', str(root), 'cat-file', '-p', sha],
            capture_output=True,
            text=True,
        )
    except OSError:
        return set()
    if shown.returncode != 0:
        return set()
    parents = [
        line.split()[1].lower()
        for line in shown.stdout.splitlines()
        if line.startswith('parent ') and len(line.split()) >= 2
    ]
    if len(parents) >= 2:
        return {sha}
    return set()


def is_noise(commit, merge_ids):
    subject = subject_of(commit.message)
    if commit.sha and commit.sha in merge_ids:
        return True
    if MERGE_SUBJECT.match(subject):
        return True
    if re.match(r'^chore\b', subject, re.IGNORECASE):
        return True
    if SKIP_TAG.search(commit.message):
        return True
    if not commit.files or all(not is_game_file(path) for path in commit.files):
        return True
    return False


def neutralize(text):
    text = text.replace('@everyone', 'everyone').replace('@here', 'here')
    text = re.sub(r'<@!?\d+>', 'someone', text)
    text = re.sub(r'<@&\d+>', 'a role', text)
    text = re.sub(r'[\x00-\x1f\x7f]', ' ', text)
    return re.sub(r'\s+', ' ', text).strip()


def too_raw(text):
    if len(text) < 12 or ' ' not in text:
        return True
    if RAW_LEAD.match(text):
        return True
    # A path or a source file name is not something to read out to players.
    if FILEISH.search(text):
        return True
    if re.search(
        r'(^|[\s\'"])(\.github|js|css|data|assets|art2?|docs|heroes|places|game-assets|desktop)/',
        text,
        re.IGNORECASE,
    ):
        return True
    letters = sum(1 for char in text if char.isalpha())
    return letters < 8


def extract_player_note(message):
    text = message.replace('\r\n', '\n').replace('\r', '\n')
    for line in text.split('\n'):
        match = PLAYER_NOTE.match(line.strip())
        if not match:
            continue
        note = match.group(1).strip()
        if note:
            return note
    return None


def is_technical_subject(message):
    subject = subject_of(message)
    if TECH_TYPE.match(subject):
        return True
    return bool(TECH_WORDS.search(subject))


def finish(text):
    """Trim a line for Discord. Do not capitalize, punctuate, or rephrase it."""
    text = neutralize(text)
    if not text:
        return None
    if len(text) > MAX_SUBJECT_LEN:
        text = text[: MAX_SUBJECT_LEN - 3].rstrip() + '...'
    return text


def line_for(commit):
    note = extract_player_note(commit.message)
    if note:
        finished = finish(note)
        if finished and not too_raw(finished):
            return finished
    if is_technical_subject(commit.message):
        return None
    text = neutralize(subject_of(commit.message))
    text = CONVENTIONAL.sub('', text).strip()
    text = SKIP_TAG.sub('', text).strip(' -:')
    text = neutralize(text)
    if not text or too_raw(text) or TECH_WORDS.search(text):
        return None
    return finish(text)


def is_gameplay(commit):
    for path in commit.files:
        if path == 'play.html' or path.startswith('js/') or path.startswith('data/'):
            return True
    return False


def player_lines(commits):
    """Up to three lines, gameplay commits ahead of styling and asset tweaks."""
    candidates = []
    for index, commit in enumerate(commits):
        text = line_for(commit)
        if not text:
            continue
        score = 2 if is_gameplay(commit) else 1
        candidates.append((score, index, text))
    candidates.sort(key=lambda item: (item[0], item[1]), reverse=True)
    chosen = []
    seen = set()
    for _score, index, text in candidates:
        key = text.casefold()
        if key in seen:
            continue
        seen.add(key)
        chosen.append((index, text))
        if len(chosen) == MAX_CHANGES:
            break
    chosen.sort()
    return [text for _index, text in chosen]


def parse_day(stamp):
    if not isinstance(stamp, str) or len(stamp) < 10:
        return None
    try:
        return date.fromisoformat(stamp[:10])
    except ValueError:
        return None


def event_day(event):
    head = event.get('head_commit') if isinstance(event, dict) else None
    if isinstance(head, dict):
        day = parse_day(head.get('timestamp'))
        if day:
            return day
    commits = event.get('commits') if isinstance(event, dict) else None
    if isinstance(commits, list) and commits and isinstance(commits[-1], dict):
        day = parse_day(commits[-1].get('timestamp'))
        if day:
            return day
    return datetime.now(timezone.utc).date()


def mood_for_day(day):
    return MOODS[day.toordinal() % len(MOODS)]


def pick_intro(run_id, day):
    lines = INTROS[mood_for_day(day)]
    try:
        index = int(str(run_id).strip())
    except (TypeError, ValueError):
        index = sum(ord(char) for char in str(run_id or ''))
    return lines[index % len(lines)]


def compare_url(event, before, after):
    raw = event.get('compare') if isinstance(event, dict) else ''
    if isinstance(raw, str) and raw.startswith(COMPARE_PREFIX):
        rest = raw[len(COMPARE_PREFIX):]
        if COMPARE_RE.fullmatch(rest):
            return raw
    if (
        FULL_SHA_RE.fullmatch(before or '')
        and FULL_SHA_RE.fullmatch(after or '')
        and not is_zero_sha(before)
        and not is_zero_sha(after)
    ):
        return f'{COMPARE_PREFIX}{before}...{after}'
    return ''


def footer_text(before, after):
    start = short_sha(before)
    end = short_sha(after)
    if start and end and start != end:
        return f'{start}...{end}'
    return end or start or 'main'


def clip(text):
    if len(text) <= MAX_DESC:
        return text
    return text[: MAX_DESC - 1].rstrip() + '…'


def build_payload(event, run_id, lines):
    before = str(event.get('before') or '')
    after = str(event.get('after') or '')
    intro = pick_intro(run_id, event_day(event))
    link = compare_url(event, before, after)
    description = clip(intro + '\n\n' + '\n'.join(lines))
    embed = {
        'title': TITLE,
        'description': description,
        'color': COLOR,
        'footer': {'text': footer_text(before, after)},
    }
    if link:
        embed['url'] = link
    return {
        'allowed_mentions': {'parse': []},
        'embeds': [embed],
    }


def decide(event, run_id, repo_root=None):
    if not isinstance(event, dict):
        return Decision(False, 'skip: push event was empty')
    if event.get('deleted') is True:
        return Decision(False, 'skip: branch was deleted')
    ref = event.get('ref')
    if isinstance(ref, str) and ref not in ('refs/heads/main',):
        return Decision(False, 'skip: not a push to main')

    commits = commits_from_event(event)
    if not commits:
        return Decision(False, 'skip: no commits in the push')

    after = str(event.get('after') or '')
    merge_ids = merge_shas_from_checkout(repo_root, after)
    game_changed = any(is_game_file(path) for commit in commits for path in commit.files)
    if not game_changed:
        return Decision(False, 'skip: no game files changed')

    real = [commit for commit in commits if not is_noise(commit, merge_ids)]
    if not real:
        return Decision(False, 'skip: every commit is noise')

    lines = player_lines(real)
    if not lines:
        return Decision(False, 'skip: nothing player-facing')

    payload = build_payload(event, run_id, lines)
    count = len(lines)
    noun = 'change' if count == 1 else 'changes'
    return Decision(True, f'post: {count} {noun}', payload)


def write_output(path, should_post):
    if not path:
        return
    with open(path, 'a', encoding='utf-8') as handle:
        handle.write('should_post=' + ('true' if should_post else 'false') + '\n')


def run(argv):
    parser = argparse.ArgumentParser(description='Build a Smudge patch-note embed from a push event.')
    parser.add_argument('--event', help='Path to the GitHub push event JSON.')
    parser.add_argument('--run-id', default='0')
    parser.add_argument('--payload-out', help='Where to write the Discord embed JSON.')
    parser.add_argument('--github-output', default='')
    parser.add_argument('--repo-root', default='.')
    parser.add_argument('--no-git', action='store_true')
    parser.add_argument('--self-test', action='store_true')
    args = parser.parse_args(argv)

    if args.self_test:
        return self_test()

    if not args.event or not args.payload_out:
        print('Need --event and --payload-out.', file=sys.stderr)
        return 1

    try:
        event = json.loads(Path(args.event).read_text(encoding='utf-8'))
    except (OSError, json.JSONDecodeError):
        print('Could not read the push event.', file=sys.stderr)
        return 1

    repo_root = None if args.no_git else args.repo_root
    decision = decide(event, args.run_id, repo_root=repo_root)
    print(decision.reason)
    if decision.should_post:
        Path(args.payload_out).write_text(
            json.dumps(decision.payload, ensure_ascii=False, indent=2) + '\n',
            encoding='utf-8',
        )
    # Write the flag after the payload so a failed write cannot post an empty note.
    write_output(args.github_output, decision.should_post)
    if not decision.should_post:
        return 0
    embed = decision.payload['embeds'][0]
    print(embed['description'])
    if embed.get('url'):
        print(embed['url'])
    return 0


def self_test():
    before = '9021bafa' + ('1' * 32)
    after = 'bfc653f5' + ('2' * 32)
    assert len(before) == 40 and len(after) == 40
    assert set(INTROS) == set(MOODS)
    assert sum(len(lines) for lines in INTROS.values()) == 16
    spoken = ' '.join(line for lines in INTROS.values() for line in lines)
    assert '—' not in spoken
    assert "Here's" not in spoken

    sample_day = date(2026, 1, 1)
    while mood_for_day(sample_day) != 'good':
        sample_day = date.fromordinal(sample_day.toordinal() + 1)
    stamp = sample_day.isoformat() + 'T15:00:00Z'

    def event(commits, **extra):
        payload = {
            'ref': 'refs/heads/main',
            'before': before,
            'after': after,
            'compare': f'{COMPARE_PREFIX}{before}...{after}',
            'head_commit': {'timestamp': stamp},
            'commits': commits,
        }
        payload.update(extra)
        return payload

    def one(message, files, sha='c' * 40):
        return {
            'id': sha,
            'message': message,
            'added': [],
            'removed': [],
            'modified': list(files),
        }

    def skipped(payload, reason_part):
        decision = decide(payload, '48215', repo_root=None)
        assert decision.should_post is False, decision.reason
        assert reason_part in decision.reason, decision.reason
        assert decision.payload is None

    skipped(
        event([one(
            'Add Smudge patch notes for Discord',
            [
                '.github/workflows/smudge-patch-notes.yml',
                '.github/scripts/smudge_patch_notes.py',
                'docs/ideas/2026-12-05-smudge-discord-patch-notes.md',
            ],
        )]),
        'no game files',
    )
    skipped(event([one('chore: tidy a comment', ['js/duel.js'])]), 'noise')
    skipped(event([one('Chore(css): regen a sheet', ['css/os.css'])]), 'noise')
    skipped(
        event([one('Fix the fishing payout\n\n[skip discord]\nInternal.', ['play.html', 'js/game.js'])]),
        'noise',
    )
    skipped(event([one('Fix the fishing payout\n\n[Skip Discord]', ['js/game.js'])]), 'noise')
    skipped(
        event([one('Merge pull request #88 from Thievn/card-text', ['js/os.js', 'css/os.css'])]),
        'noise',
    )
    skipped(event([one('Merge branch \'card-text\' into main', ['play.html'])]), 'noise')
    skipped(event([one('Where the new card text sits', ['docs/ideas/card-text.md'])]), 'no game files')
    skipped(event([one('Add a note about fishing', ['README.md', 'PLAN.md'])]), 'no game files')
    skipped(event([]), 'no commits')
    skipped(event([one('Live cards', ['js/os.js'])], deleted=True), 'deleted')
    skipped(event([one('Live cards', ['js/os.js'])], ref='refs/heads/experiment'), 'not a push')

    # "choreography" is a word, not a chore commit. The subject is posted as written.
    lively = decide(event([one(
        'Choreography of the duel animation feels snappier now',
        ['js/duel.js'],
    )]), '3', repo_root=None)
    assert lively.should_post is True, lively.reason
    assert lively.payload['embeds'][0]['description'].startswith(INTROS['good'][3])
    assert 'Choreography of the duel animation feels snappier now' in lively.payload['embeds'][0]['description']

    # Run id 4 on a good-mood day uses the first good intro (4 % 4 == 0).
    mixed = event([
        one('chore: tidy a comment in the duel layout', ['js/duel.js'], sha='a' * 40),
        one('refactor: move duel math into a helper', ['js/duel.js'], sha='b' * 40),
        one('rename the duel stylesheet', ['css/duel.css'], sha='c' * 40),
        one(
            'Adjust card text fitting\n\nPlayer note: Level 7 card text fits in the panel.',
            ['js/os.js', 'css/os.css'],
            sha='d' * 40,
        ),
        one(
            'Tweak frame spacing\n\nPlayer note: The card frame has more room for the name.',
            ['css/os.css'],
            sha='e' * 40,
        ),
        one(
            'Note the frame measurements for later\n\n[skip discord]',
            ['docs/ideas/frames.md', 'play.html'],
            sha='1' * 40,
        ),
        one('Merge pull request #88 from Thievn/card-text', ['js/os.js'], sha='2' * 40),
        one('docs: where the new card text sits', ['docs/ideas/card-text.md'], sha='3' * 40),
        one(
            'feat(fishing): update the payout table\n\nPlayer note: Fishing pays 10% more ink.',
            ['data/rules.json'],
            sha='4' * 40,
        ),
        one(
            'New hero portrait\n\nPlayer note: A new hero portrait is on the card.',
            ['assets/v2/heroes/cleocatra.webp'],
            sha='5' * 40,
        ),
        one(
            'Show ink on the home screen\n\nPlayer note: The home screen shows your ink before you summon.',
            ['play.html'],
            sha='6' * 40,
        ),
    ])
    decision = decide(mixed, '4', repo_root=None)
    assert decision.should_post is True, decision.reason
    embed = decision.payload['embeds'][0]
    assert decision.payload['allowed_mentions'] == {'parse': []}
    assert list(decision.payload) == ['allowed_mentions', 'embeds']
    assert 'username' not in decision.payload
    assert 'avatar_url' not in decision.payload
    assert len(decision.payload['embeds']) == 1
    assert embed['title'] == TITLE
    assert embed['description'] == (
        "Good news, summoners. I'm in a great mood and the update is live.\n\n"
        'Level 7 card text fits in the panel.\n'
        'Fishing pays 10% more ink.\n'
        'The home screen shows your ink before you summon.'
    )
    assert 'card frame' not in embed['description']
    assert 'hero portrait' not in embed['description']
    assert 'helper' not in embed['description']
    assert embed['footer']['text'] == '9021baf...bfc653f'
    assert embed['url'] == f'{COMPARE_PREFIX}{before}...{after}'
    assert embed['color'] == COLOR

    raw = decide(event([
        one('wip', ['js/os.js']),
        one('update js/os.js', ['js/os.js']),
    ]), '1', repo_root=None)
    assert raw.should_post is False
    assert 'player-facing' in raw.reason

    shout = decide(event([one(
        'feat: fishing pays more and @everyone should see @here',
        ['play.html'],
    )]), '2', repo_root=None)
    text = shout.payload['embeds'][0]['description']
    assert '@everyone' not in text and '@here' not in text
    assert 'everyone' in text and 'fishing pays more' in text

    quoted = decide(event([one(
        'Shop button copy\n\nPlayer note: The shop button says "Soon".',
        ['play.html'],
    )]), '3', repo_root=None)
    encoded = json.dumps(quoted.payload)
    assert '\\"Soon\\"' in encoded
    json.loads(encoded)

    evil = event([one(
        'Relic-vault cards are on the live game\n\nPlayer note: Relic-vault cards are on the live game.',
        ['play.html', 'docs/ideas/note.md'],
    )])
    evil['compare'] = 'https://evil.example/not-the-compare'
    safe = decide(evil, '4', repo_root=None)
    blob = json.dumps(safe.payload)
    assert 'evil.example' not in blob
    assert safe.payload['embeds'][0]['url'].startswith(COMPARE_PREFIX)

    both = decide(event([one(
        'docs: the help line on the play page is clearer now',
        ['play.html', 'docs/ideas/help.md'],
    )]), '6', repo_root=None)
    assert both.should_post is True
    assert 'the help line on the play page is clearer now' in both.payload['embeds'][0]['description']

    bang = decide(event([one(
        'feat!: fishing pays 10% more ink on trips under five minutes',
        ['js/game.js'],
    )]), '8', repo_root=None)
    assert 'fishing pays 10% more ink on trips under five minutes' in bang.payload['embeds'][0]['description']
    scoped = decide(event([one(
        'feat(cards)!: level seven text stays inside the panel',
        ['css/os.css'],
    )]), '9', repo_root=None)
    assert 'level seven text stays inside the panel' in scoped.payload['embeds'][0]['description']
    route = decide(event([one(
        'Add the Ostia/Bondi fishing route for players',
        ['js/game.js'],
    )]), '11', repo_root=None)
    assert 'Add the Ostia/Bondi fishing route for players' in route.payload['embeds'][0]['description']

    many = decide(event([
        one(
            f'feat: add change {n}\n\nPlayer note: Change {n} is now in the game.',
            ['js/game.js'],
            sha=f'{n:040x}',
        )
        for n in range(1, 7)
    ]), '7', repo_root=None)
    description = many.payload['embeds'][0]['description']
    assert 'Change 1 is now' not in description
    assert 'Change 3 is now' not in description
    assert 'Change 4 is now in the game.' in description
    assert 'Change 5 is now in the game.' in description
    assert 'Change 6 is now in the game.' in description
    assert description.index('Change 4') < description.index('Change 5') < description.index('Change 6')

    # One gameplay change leaves room for a styling note. Three gameplay notes do not.
    both_kinds = decide(event([
        one(
            'Frame spacing\n\nPlayer note: The card frame has more room for the name.',
            ['css/os.css'],
            sha='a' * 40,
        ),
        one(
            'Payout\n\nPlayer note: Fishing pays 10% more ink.',
            ['data/rules.json'],
            sha='b' * 40,
        ),
    ]), '4', repo_root=None)
    both_text = both_kinds.payload['embeds'][0]['description']
    assert 'Fishing pays 10% more ink.' in both_text
    assert 'The card frame has more room for the name.' in both_text

    noted_refactor = decide(event([one(
        'refactor: extract the payout helper\n\nPlayer note: Fishing pays 10% more ink.',
        ['js/game.js'],
    )]), '5', repo_root=None)
    assert 'Fishing pays 10% more ink.' in noted_refactor.payload['embeds'][0]['description']
    assert 'helper' not in noted_refactor.payload['embeds'][0]['description']
    assert 'refactor' not in noted_refactor.payload['embeds'][0]['description'].lower()

    skipped(event([one('refactor: move duel math into a helper', ['js/duel.js'])]), 'player-facing')
    skipped(event([one('fix internal loot table indexing', ['js/game.js'])]), 'player-facing')
    skipped(event([one('rename os.js to game.js', ['js/os.js'])]), 'player-facing')

    # Same intro twice around the list length, and a different one beside it.
    plain = 'The boot screen says when the game is open.'
    first = decide(event([one(plain, ['play.html'])]), '0', repo_root=None)
    again = decide(event([one(plain, ['play.html'])]), '4', repo_root=None)
    other = decide(event([one(plain, ['play.html'])]), '1', repo_root=None)
    assert first.payload['embeds'][0]['description'].startswith(INTROS['good'][0])
    assert again.payload['embeds'][0]['description'].startswith(INTROS['good'][0])
    assert other.payload['embeds'][0]['description'].startswith(INTROS['good'][1])
    assert plain in first.payload['embeds'][0]['description']
    next_day = date.fromordinal(sample_day.toordinal() + 1)
    shifted = decide(event(
        [one(plain, ['play.html'])],
        head_commit={'timestamp': next_day.isoformat() + 'T15:00:00Z'},
    ), '0', repo_root=None)
    assert mood_for_day(next_day) != 'good'
    assert shifted.payload['embeds'][0]['description'].startswith(INTROS[mood_for_day(next_day)][0])

    print('self-test ok')
    return 0


if __name__ == '__main__':
    sys.exit(run(sys.argv[1:]))
