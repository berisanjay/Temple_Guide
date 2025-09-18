import sys
import json
from sentence_transformers import SentenceTransformer

text = sys.argv[1]
model = SentenceTransformer("all-MiniLM-L6-v2")
embedding = model.encode([text])[0].tolist()  # convert to list for JSON

print(json.dumps(embedding))
