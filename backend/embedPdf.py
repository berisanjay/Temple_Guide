from pathlib import Path
import pdfplumber
from chromadb import Client
from chromadb.utils import embedding_functions

# --------------------------
# Configuration
# --------------------------
PDF_FILE = Path("uploads/1758195842051-218976237.pdf")  # path to your PDF
COLLECTION_NAME = "temple_xyz_pdf"         # collection name in Chroma
CHUNK_SIZE = 500                            # characters per chunk

# --------------------------
# Initialize Chroma client
# --------------------------
chroma = Client()  # Assumes local Chroma server running at default

# --------------------------
# Use SentenceTransformer via Chroma embedding function
# --------------------------
st_embedding_function = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name="all-MiniLM-L6-v2"
)

# --------------------------
# Read PDF text
# --------------------------
if not PDF_FILE.exists():
    raise FileNotFoundError(f"PDF file not found: {PDF_FILE}")

text = ""
with pdfplumber.open(PDF_FILE) as pdf:
    for page in pdf.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"

# --------------------------
# Split text into chunks
# --------------------------
chunks = [text[i:i+CHUNK_SIZE] for i in range(0, len(text), CHUNK_SIZE)]

# --------------------------
# Create/get collection
# --------------------------
collection = chroma.get_or_create_collection(
    name=COLLECTION_NAME,
    embedding_function=st_embedding_function
)

# --------------------------
# Add chunks to Chroma
# --------------------------
collection.add(
    documents=chunks,
    ids=[f"{i}" for i in range(len(chunks))]
)

print(f"PDF embeddings added to collection '{COLLECTION_NAME}'")
