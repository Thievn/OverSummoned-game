#!/usr/bin/env python3
"""Decide whether a push to main deserves a Smudge patch note, and build the embed.

The push event (github.event.commits) is the source of commit messages and
changed files. This script never sees the Discord webhook and never calls out.

A commit is noise when it is a merge, the subject starts with "chore",
the message contains [skip discord], or every path it touches is outside
the live game. The job posts only when at least one commit is not noise
and at least one changed path is a game file.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

REPO_WEB = 'https://github.com/Thievn/OverSummoned-game'
COMPARE_PREFIX = REPO_WEB + '/compare/'
TITLE = 'Ledger update'
FALLBACK = "The game just got a fresh drop. Jump in and see what's new."
COLOR = 0x1F7A6B  # deep teal, close to his hood
MAX_SUBJECTS = 4
MAX_SUBJECT_LEN = 220
MAX_DESC = 1500

INTROS = (
    'Alright, listen up. Ledger update.',
    "The ink's still wet. Come see what fell out.",
    'I stamped the page. You get the short version.',
    "The book changed while I wasn't looking. Typical. Here's what I caught.",
    "Three hundred years of this book and it still won't sit still. Here's the page.",
)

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


def clean_subject(message):
    text = neutralize(subject_of(message))
    text = CONVENTIONAL.sub('', text).strip()
    text = SKIP_TAG.sub('', text).strip(' -:')
    text = neutralize(text)
    if too_raw(text):
        return None
    if text[0].isalpha() and text[0].islower():
        text = text[0].upper() + text[1:]
    if len(text) > MAX_SUBJECT_LEN:
        text = text[: MAX_SUBJECT_LEN - 3].rstrip() + '...'
    if text[-1] not in '.!?':
        text += '.'
    return text


def pick_intro(run_id):
    try:
        index = int(str(run_id).strip())
    except (TypeError, ValueError):
        index = sum(ord(char) for char in str(run_id or ''))
    return INTROS[index % len(INTROS)]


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


def build_payload(event, run_id, real_commits):
    before = str(event.get('before') or '')
    after = str(event.get('after') or '')
    intro = pick_intro(run_id)
    subjects = []
    seen = set()
    for commit in real_commits:
        cleaned = clean_subject(commit.message)
        if not cleaned:
            continue
        key = cleaned.casefold()
        if key in seen:
            continue
        seen.add(key)
        subjects.append(cleaned)

    link = compare_url(event, before, after)
    if subjects:
        shown = subjects[:MAX_SUBJECTS]
        if len(subjects) > MAX_SUBJECTS:
            if link:
                shown.append("And a few more changes I haven't sorted. The link has the rest.")
            else:
                shown.append("And a few more changes I haven't sorted.")
        body = '\n'.join(shown)
    else:
        sha = short_sha(after)
        if not sha and real_commits:
            sha = short_sha(real_commits[-1].sha)
        body = FALLBACK if not sha else f'{FALLBACK}\n\n{sha}'

    description = clip(intro + '\n\n' + body)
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

    payload = build_payload(event, run_id, real)
    count = len(real)
    noun = 'subject' if count == 1 else 'subjects'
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

    def event(commits, **extra):
        payload = {
            'ref': 'refs/heads/main',
            'before': before,
            'after': after,
            'compare': f'{COMPARE_PREFIX}{before}...{after}',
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

    # "choreography" is a word, not a chore commit.
    lively = decide(event([one(
        'Choreography of the duel animation feels snappier now',
        ['js/duel.js'],
    )]), '48215', repo_root=None)
    assert lively.should_post is True, lively.reason

    mixed = event([
        one('chore: tidy a comment in the duel layout', ['js/duel.js'], sha='a' * 40),
        one(
            'Fit relic-vault card text so level-7 lines stay readable',
            ['js/os.js', 'css/os.css'],
            sha='b' * 40,
        ),
        one(
            'Note the frame measurements for later\n\n[skip discord]',
            ['docs/ideas/frames.md', 'play.html'],
            sha='c' * 40,
        ),
        one('Merge pull request #88 from Thievn/card-text', ['js/os.js'], sha='d' * 40),
        one('docs: where the new card text sits', ['docs/ideas/card-text.md'], sha='e' * 40),
        one(
            'feat(fishing): the river pays a little more ink when you stick with it',
            ['js/game.js', 'data/rules.json'],
            sha='f' * 40,
        ),
    ])
    # 48215 % 5 == 0, so the first intro is the one Dean can read in the PR.
    assert 48215 % len(INTROS) == 0
    decision = decide(mixed, '48215', repo_root=None)
    assert decision.should_post is True, decision.reason
    embed = decision.payload['embeds'][0]
    assert decision.payload['allowed_mentions'] == {'parse': []}
    assert list(decision.payload) == ['allowed_mentions', 'embeds']
    assert 'username' not in decision.payload
    assert 'avatar_url' not in decision.payload
    assert len(decision.payload['embeds']) == 1
    assert embed['title'] == TITLE
    assert embed['description'] == (
        'Alright, listen up. Ledger update.\n\n'
        'Fit relic-vault card text so level-7 lines stay readable.\n'
        'The river pays a little more ink when you stick with it.'
    )
    assert embed['footer']['text'] == '9021baf...bfc653f'
    assert embed['url'] == f'{COMPARE_PREFIX}{before}...{after}'
    assert embed['color'] == COLOR

    raw = decide(event([
        one('wip', ['js/os.js']),
        one('update js/os.js', ['js/os.js']),
    ]), '1', repo_root=None)
    assert raw.should_post is True
    assert FALLBACK in raw.payload['embeds'][0]['description']
    assert 'bfc653f' in raw.payload['embeds'][0]['description']
    assert INTROS[1] in raw.payload['embeds'][0]['description']

    shout = decide(event([one(
        'feat: fishing pays more and @everyone should see @here',
        ['play.html'],
    )]), '2', repo_root=None)
    text = shout.payload['embeds'][0]['description']
    assert '@everyone' not in text and '@here' not in text
    assert 'everyone' in text and 'Fishing pays more' in text

    quoted = decide(event([one(
        'feat: say "hello" to the ledger, & keep the comma',
        ['data/voice.json'],
    )]), '3', repo_root=None)
    encoded = json.dumps(quoted.payload)
    assert '\\"hello\\"' in encoded
    json.loads(encoded)

    evil = event([one(
        'Bring the relic-vault cards onto the live game at last',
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
    assert 'The help line on the play page is clearer now.' in both.payload['embeds'][0]['description']

    bang = decide(event([one(
        'feat!: fishing pays a fairer rate on short sessions',
        ['js/game.js'],
    )]), '8', repo_root=None)
    assert 'Fishing pays a fairer rate on short sessions.' in bang.payload['embeds'][0]['description']
    scoped = decide(event([one(
        'feat(cards)!: level seven text stays inside the panel',
        ['css/os.css'],
    )]), '9', repo_root=None)
    assert 'Level seven text stays inside the panel.' in scoped.payload['embeds'][0]['description']
    route = decide(event([one(
        'Add the Ostia/Bondi fishing route for players',
        ['js/game.js'],
    )]), '11', repo_root=None)
    assert 'Add the Ostia/Bondi fishing route for players.' in route.payload['embeds'][0]['description']

    many = decide(event([
        one(f'feat: change number {n} lands in the ledger for players today', ['js/game.js'], sha=f'{n:040x}')
        for n in range(1, 7)
    ]), '7', repo_root=None)
    description = many.payload['embeds'][0]['description']
    assert 'Change number 1 lands' in description
    assert 'Change number 4 lands' in description
    assert 'Change number 5 lands' not in description
    assert "haven't sorted" in description

    # Same intro twice around the list length, and a different one beside it.
    first = decide(event([one('Add a clearer boot line for the ledger', ['play.html'])]), '0', repo_root=None)
    again = decide(event([one('Add a clearer boot line for the ledger', ['play.html'])]), '5', repo_root=None)
    other = decide(event([one('Add a clearer boot line for the ledger', ['play.html'])]), '1', repo_root=None)
    assert first.payload['embeds'][0]['description'].startswith(INTROS[0])
    assert again.payload['embeds'][0]['description'].startswith(INTROS[0])
    assert other.payload['embeds'][0]['description'].startswith(INTROS[1])

    print('self-test ok')
    return 0


if __name__ == '__main__':
    sys.exit(run(sys.argv[1:]))
