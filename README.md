# POST-ASTROLOGY

**Yutong Du**  
15 March 2025

---

## Project Description

POST-ASTROLOGY visualises semantic relationships between texts as a constellation of stars. The project explores how abstract concepts, beliefs and symbolic systems can be represented through computational visual structures.

A transformer embedding model converts text into vector space, where semantic relationships between words and sentences can be measured numerically. UMAP dimensionality reduction is then used to map this high-dimensional data into a two-dimensional layout, allowing the semantic structure of the dataset to appear as a constellation-like star field.

When a user enters a concept, the system searches for the most semantically similar texts within the dataset. These related texts are highlighted as a constellation of stars, revealing patterns of meaning through spatial relationships. At the same time, an ambient soundscape is generated based on similarity values, creating an audiovisual interpretation of the semantic network.

---

## Instructions

1. Type a sign, belief, or concept into the text input box.  
2. Press **"Interpret"** to search the dataset.  
3. The system identifies semantically related texts and highlights them as a constellation of stars.  
4. Hover over a star to reveal the corresponding text.  
5. Listen to the generated ambient soundscape, which reflects similarity relationships between the texts.

---

## System Structure

The project combines natural language processing, dimensionality reduction and generative audiovisual design.

- **Transformer Embedding Model**  
  Converts input text into high-dimensional vector representations.

- **UMAP Dimensionality Reduction**  
  Maps vector space into a two-dimensional structure for visualisation.

- **p5.js Visual System**  
  Displays the semantic relationships as constellations of stars.

- **Sound Generation**  
  Similarity values influence parameters of an ambient soundscape.

This system transforms textual meaning into spatial and sonic relationships, allowing semantic connections to appear as evolving constellations.

---

## Tools and Technologies

- p5.js  
- p5.sound  
- Transformers.js  
- HuggingFace ONNX embedding model  
- UMAP-js

---

## Acknowledgments

p5.js Reference  
https://p5js.org/

p5.sound Library  
https://p5js.org/reference/#/libraries/p5.sound

Transformers.js Documentation  
https://huggingface.co/docs/transformers.js

HuggingFace ONNX embedding model  
https://huggingface.co/onnx-community/embeddinggemma-300m-ONNX

UMAP-js Library  
https://github.com/PAIR-code/umap-js

Rebecca Aston  
Workshops in Creative Coding 2 – course materials