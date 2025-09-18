import sys
from pathlib import Path
from chromadb import Client
from chromadb.utils import embedding_functions
import pdfplumber

# Command line args: python embedPdf.py <pdf_path> <temple_id>
pdf_path = Path(sys.argv[1])
temple_id = sys.argv[2]

if not pdf_path.exists():
    print(f"PDF not found: {pdf_path}")
    sys.exit(1)

# Initialize Chroma client
chroma = Client()

# SentenceTransformer embedding function
st_embedding_function = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name='all-MiniLM-L6-v2'
)

# Extract text from PDF
text = ""
with pdfplumber.open(pdf_path) as pdf:
    for page in pdf.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"

# Split into 500-character chunks
chunks = [text[i:i+500] for i in range(0, len(text), 500)]

# Collection name = temple_<temple_id>
collection_name = f"temple_{temple_id}"
collection = chroma.get_or_create_collection(
    name=collection_name,
    embedding_function=st_embedding_function
)

# Add chunks to Chroma
collection.add(
    documents=chunks,
    ids=[str(i) for i in range(len(chunks))]
)

print(f"PDF embeddings added to collection '{collection_name}'")
