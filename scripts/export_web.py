"""Build a static puzzle bank from the original saved MiniLM embeddings."""
import json
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
words = (ROOT / 'word_list.txt').read_text(encoding='utf-8').splitlines()
vectors = np.load(ROOT / 'embed_store.npy')
assert vectors.shape[1] == len(words)
vectors = vectors / np.maximum(np.linalg.norm(vectors, axis=0), 1e-12)
targets = 'ocean forest piano coffee mountain garden bicycle library thunder kitchen elephant rainbow winter camera island music chocolate river space butterfly castle desert football painting train apple moon bridge flower diamond'.split()
puzzles = []
for target in targets:
    idx = words.index(target)
    scores = vectors[:, idx] @ vectors
    scores[idx] = 2  # The answer is always rank one, even for duplicate vectors.
    order = np.argsort(-scores, kind='stable')
    ranks = np.empty(len(words), dtype=int)
    ranks[order] = np.arange(1, len(words) + 1)
    puzzles.append({'id': target, 'ranks': ranks.tolist()})
output = ROOT / 'web' / 'data.js'
output.parent.mkdir(exist_ok=True)
output.write_text('window.PUZZLE_DATA=' + json.dumps({'version': 1, 'words': words, 'puzzles': puzzles}, separators=(',', ':')) + ';\n', encoding='utf-8')
print(f'Exported {len(puzzles)} puzzles, {len(words)} words, {output.stat().st_size:,} bytes')

